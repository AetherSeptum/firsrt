云枢智学 · 开发环境 Docker 基础设施说明
========================================

一、概述
--------
本目录下的 docker-compose.yml 仅提供开发环境基础设施容器：
MySQL 8 + Redis 7 + MinIO（对象存储） + minio-init（一次性初始化）。
后端 Spring Boot 与学员端/管理端前端不容器化，均在宿主机本地运行（IDE / pnpm dev）。
Nginx 统一入口留到前后端联调完成后补充。

Compose 项目名：yszx
网络：yszx-net（bridge）
数据卷：mysql-data / redis-data / minio-data


二、相关文件清单
----------------
docker/docker-compose.yml
    容器编排定义（MySQL、Redis、MinIO、minio-init）
docker/.env
    实际生效的开发环境变量（含开发口令，勿提交）
docker/.env.example
    环境变量模板，复制为 .env 后按需修改
docker/minio/init.sh
    minio-init 容器执行的脚本：创建业务桶并开放匿名只读
docker/README.md
    原开发环境说明文档

scripts/sql/schema.sql
    建表脚本（库 yszx，23 张业务表 + 种子数据），首次启动时挂载为 01-schema.sql
scripts/sql/dev_seed_subject_stages.sql
    开发阶段学科阶段种子数据，挂载为 02-dev_seed_subject_stages.sql
scripts/sql/dev_seed_students.sql
    开发/测试学员及学习记录数据，挂载为 03-dev_seed_students.sql

后端配置（需与 .env 保持一致）：
backend/src/main/resources/application.yml        （端口 8080、JWT 密钥、默认密码等）
backend/src/main/resources/application-dev.yml    （dev profile：连接信息）

前端配置：
portal-web/vite.config.ts    （学员端 127.0.0.1:5173，/api→8080，/files→9000）
portal-web/.env.development  VITE_API_BASE=/api/portal/v1
admin-web/vite.config.ts     （管理端 127.0.0.1:5174，base=/admin/，/api→8080，/files→9000）
admin-web/.env.development   VITE_API_BASE=/api/admin/v1，VITE_PORTAL_URL=http://127.0.0.1:5173/


三、容器服务清单
----------------
1. mysql
   镜像：mysql:8.0
   容器名：yszx-mysql
   端口：宿主机 ${MYSQL_PORT:-13306} → 容器 3306（避开本机 MySQL 3306）
   环境变量：
     TZ = UTC
     MYSQL_ROOT_PASSWORD（必填，来自 .env）
     MYSQL_DATABASE（默认 yszx）
   启动参数：utf8mb4 / utf8mb4_0900_ai_ci / default-time-zone=+00:00
   数据卷：mysql-data → /var/lib/mysql
   初始化脚本（仅在数据卷为空的首次启动时按顺序执行）：
     01-schema.sql                 ← ../scripts/sql/schema.sql
     02-dev_seed_subject_stages.sql ← ../scripts/sql/dev_seed_subject_stages.sql
     03-dev_seed_students.sql      ← ../scripts/sql/dev_seed_students.sql
   健康检查：mysqladmin ping，5s 间隔，30 次重试，30s 启动等待

2. redis
   镜像：redis:7-alpine
   容器名：yszx-redis
   端口：宿主机 ${REDIS_PORT:-16379} → 容器 6379（避开本机 Redis 6379）
   环境变量：REDIS_PASSWORD（必填，来自 .env）
   启动命令：redis-server --appendonly yes --requirepass ${REDIS_PASSWORD}
   数据卷：redis-data → /data
   健康检查：redis-cli ping，5s 间隔，20 次重试

3. minio
   镜像：pgsty/minio:RELEASE.2026-08-04T00-00-00Z
   容器名：yszx-minio
   端口：
     ${MINIO_API_PORT:-9000}    → 9000（API / S3）
     ${MINIO_CONSOLE_PORT:-9001} → 9001（Web 控制台）
   启动命令：server /data --console-address ":9001"
   环境变量：
     MINIO_ROOT_USER（必填，来自 .env）
     MINIO_ROOT_PASSWORD（必填，来自 .env）
   数据卷：minio-data → /data
   健康检查：curl http://localhost:9000/minio/health/live

4. minio-init（一次性初始化容器）
   镜像：pgsty/mc:latest
   容器名：yszx-minio-init
   执行完成后退出（restart: "no"）
   依赖：minio 健康后启动
   环境变量：
     MINIO_ENDPOINT = http://minio:9000（容器网络内地址）
     MINIO_ROOT_USER（来自 .env）
     MINIO_ROOT_PASSWORD（来自 .env）
     MINIO_BUCKET = ${MINIO_BUCKET:-yszx}
   挂载：./minio/init.sh → /init.sh（只读）
   动作（init.sh）：
     mc alias set local ...
     mc mb --ignore-existing local/$MINIO_BUCKET        创建业务桶
     mc anonymous set download local/$MINIO_BUCKET       开放匿名只读下载
   说明：匿名只读使浏览器可直接访问 /files/yszx/{yyyy/MM/dd}/{uuid}.{ext}（由网关/开发代理转发到 MinIO）


四、开发环境变量与账号密码（来自 docker/.env）
-----------------------------------------------
MySQL
  主机：127.0.0.1
  端口：13306（容器内 3306）
  用户：root
  密码：yszx_dev_root
  数据库：yszx
  JDBC：
    jdbc:mysql://127.0.0.1:13306/yszx?useUnicode=true&characterEncoding=utf8&serverTimezone=UTC&useSSL=false&allowPublicKeyRetrieval=true

Redis
  主机：127.0.0.1
  端口：16379（容器内 6379）
  密码：yszx_dev_redis
  database：0（后端配置）

MinIO
  API 地址：http://127.0.0.1:9000
  控制台：http://127.0.0.1:9001
  Access Key（MINIO_ROOT_USER）：yszxadmin
  Secret Key（MINIO_ROOT_PASSWORD）：yszx_dev_minio
  业务桶（MINIO_BUCKET）：yszx
  权限：匿名只读下载（download）

.env 文件内容汇总：
  MYSQL_ROOT_PASSWORD=yszx_dev_root
  MYSQL_DATABASE=yszx
  MYSQL_PORT=13306
  REDIS_PASSWORD=yszx_dev_redis
  REDIS_PORT=16379
  MINIO_ROOT_USER=yszxadmin
  MINIO_ROOT_PASSWORD=yszx_dev_minio
  MINIO_BUCKET=yszx
  MINIO_API_PORT=9000
  MINIO_CONSOLE_PORT=9001


五、后端与前端相关配置
----------------------
后端（backend/src/main/resources/application.yml）
  server.port: 8080
  spring.profiles.active: dev
  app.default-password: ${APP_DEFAULT_PASSWORD:}（dev 环境默认 yszx@123456）
  app.jwt.admin-secret:  默认 yszx-admin-dev-jwt-secret-key-change-me-0123456789abcdef
  app.jwt.portal-secret: 默认 yszx-portal-dev-jwt-secret-key-change-me-0123456789abcdef
  app.jwt.access-ttl: 2h；refresh-ttl: 14d
  multipart: 单文件 5MB，单请求 10MB

后端 dev profile（application-dev.yml）
  数据源：127.0.0.1:13306/yszx，root / yszx_dev_root，Hikari 最大连接数 10
  Redis：127.0.0.1:16379，密码 yszx_dev_redis，db 0，超时 3s
  MinIO：endpoint http://127.0.0.1:9000，access-key yszxadmin，secret-key yszx_dev_minio，bucket yszx

前端开发代理
  学员端 portal-web：http://127.0.0.1:5173
    /api   → http://127.0.0.1:8080
    /files → http://127.0.0.1:9000（去掉 /files 前缀）
  管理端 admin-web：http://127.0.0.1:5174（部署路径 /admin/）
    /api   → http://127.0.0.1:8080
    /files → http://127.0.0.1:9000（去掉 /files 前缀）


六、种子数据说明
----------------
scripts/sql/dev_seed_students.sql
  5 名测试学员（id 1001~1005，手机号 13800001001~13800001005）
  初始密码明文：admin123（BCrypt 哈希）
  另含刷题记录 / 面试记录 / 课程完成记录造数
  仅本地开发联调使用，禁止生产执行

scripts/sql/dev_seed_subject_stages.sql
  为 8 个主要学科补充阶段种子数据，幂等（INSERT IGNORE）


七、启动步骤与服务地址（URL）
------------------------------
前置要求：Docker Desktop、JDK 17 + Maven、Node.js + pnpm

步骤 1：启动基础设施容器
  cd docker
  docker compose up -d        # 启动全部容器
  docker compose ps           # 查看状态（mysql / redis / minio 应为 healthy）
  docker compose logs -f      # 查看日志
  docker compose down         # 停止（保留数据卷）
  docker compose down -v      # 停止并清空数据卷（下次启动重新执行初始化 SQL）

步骤 2：启动后端（Spring Boot，profile=dev）
  cd backend
  mvn spring-boot:run
  测试（需基础设施已启动）：mvn test

步骤 3：启动前端（两个终端分别执行）
  cd portal-web && pnpm install && pnpm dev
  cd admin-web  && pnpm install && pnpm dev

步骤 4：浏览器访问
  学员端：        http://127.0.0.1:5173/
  管理端：        http://127.0.0.1:5174/admin/
  后端接口服务：  http://127.0.0.1:8080/
  接口文档：      http://127.0.0.1:8080/swagger-ui.html
  OpenAPI JSON：  http://127.0.0.1:8080/v3/api-docs
  MinIO 控制台：  http://127.0.0.1:9001/    （账号 yszxadmin / yszx_dev_minio）
  MinIO API：     http://127.0.0.1:9000/
  MinIO 文件直链：http://127.0.0.1:5173/files/yszx/{yyyy/MM/dd}/{uuid}.{ext}
                  （开发期由 Vite 代理去掉 /files 前缀转发到 MinIO；管理端经 5174 同理）

测试账号
  测试学员：手机号 13800001001~13800001005，密码 admin123（仅种子数据）
  内置管理员：用户名 admin，密码取后端 APP_DEFAULT_PASSWORD
              （application-dev.yml 未设置时为 yszx@123456；由 BuiltinAdminInitializer
               在后端首次启动时写入 BCrypt 哈希）

前端其他常用命令
  pnpm build        # 类型检查 + 构建
  pnpm preview      # 预览构建产物
  pnpm gen:types    # 由 http://localhost:8080/v3/api-docs 生成接口类型


八、注意事项
------------
1. 初始化 SQL 只在 mysql-data 数据卷为空时执行一次。修改 scripts/sql/ 后需执行
   docker compose down -v 重建，或手工导入。
2. 所有口令来自 docker/.env（模板见 .env.example）；后端 application-dev.yml
   中的连接信息需与 .env 保持一致。
3. 端口 13306 / 16379 用于避开宿主机本机 MySQL(3306) 与 Redis(6379)。
4. 修改 minio-init 后需先 down 再 up 才会重新执行建桶逻辑。
5. 本文件中的口令均为本地开发用默认值，勿用于生产，勿将 .env 提交到版本库。
