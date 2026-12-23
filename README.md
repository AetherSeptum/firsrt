# 云枢智学

AI 赋能的智能面试训练平台（学员端 + 管理端 + 模块化单体后端）。

## 目录

| 目录 | 说明 |
|---|---|
| `docs/` | 需求文档、设计文档（`design/`）与规范（`rules/`） |
| `backend/` | 后端服务：Java 17 + Spring Boot 3 + MyBatis-Plus + MySQL + Redis + MinIO |
| `portal-web/` | 学员端前端：Vue 3 + TypeScript + Vite + Pinia + Element Plus + ECharts |
| `admin-web/` | 管理端前端（部署路径 `/admin/`），技术栈同学员端 |
| `docker/` | 开发环境基础设施：MySQL 8 + Redis 7 + MinIO |
| `scripts/sql/` | 建表脚本 `schema.sql` 与开发种子数据 |
| `prototype/` | 页面原型（只读设计依据） |

## 本地开发启动

### 1. 基础设施（Docker）

```bash
cd docker
docker compose up -d
```

| 服务 | 地址 | 账号 / 密码 |
|---|---|---|
| MySQL | `127.0.0.1:13306` | `root` / `yszx_dev_root`，库 `yszx` |
| Redis | `127.0.0.1:16379` | 密码 `yszx_dev_redis` |
| MinIO | `127.0.0.1:9000`（控制台 `:9001`） | `yszxadmin` / `yszx_dev_minio`，桶 `yszx` |

详见 [docker/README.md](docker/README.md)。

### 2. 后端

```bash
cd backend
mvn spring-boot:run          # http://127.0.0.1:8080
# 接口文档：http://127.0.0.1:8080/swagger-ui.html （OpenAPI JSON：/v3/api-docs）
```

测试（需基础设施已启动）：

```bash
mvn test
```

### 3. 前端

```bash
cd portal-web && pnpm install && pnpm dev   # http://127.0.0.1:5173
cd admin-web  && pnpm install && pnpm dev   # http://127.0.0.1:5174/admin/
```

开发服务器已配置同域代理：`/api` → `http://127.0.0.1:8080`，`/files` → `http://127.0.0.1:9000`（去掉 `/files` 前缀）。

## 关键约定

- 统一响应：`{ code, message, data }`；成功 `code=0`，失败按真实 HTTP 状态码返回，业务码见 `docs/design/04.API接口设计.md` 附录 B。
- 路径分区：学员端 `/api/portal/v1/**`，管理端 `/api/admin/v1/**`，两端 JWT 互相独立。
- 数据库规范见 `docs/rules/database-rules.md`（自增主键、禁止物理外键、逻辑删除 `delete_flag`）。
- 契约生成：后端 `/v3/api-docs` 为唯一来源，前端 `pnpm gen:types` 生成 `src/types/generated/api.d.ts`（不手工修改）。
