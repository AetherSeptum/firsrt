# 开发环境 Docker

仅提供基础设施容器，后端与两端前端在宿主机本地运行（IDE / pnpm dev）。
Nginx 统一入口留到前后端联调完成后补充。

## 容器清单

| 服务 | 镜像 | 宿主机端口 | 说明 |
|---|---|---|---|
| mysql | mysql:8.0 | 13306 → 3306 | 库 `yszx`，utf8mb4_0900_ai_ci，UTC；首次启动执行 `scripts/sql/` 建表与开发种子 |
| redis | redis:7-alpine | 16379 → 6379 | AOF 持久化，需密码 |
| minio | pgsty/minio:RELEASE.2026-08-04T00-00-00Z | 9000 / 9001 | API / 控制台 |
| minio-init | pgsty/mc:latest | — | 一次性：建桶 `yszx` 并开放匿名只读，执行完即退出 |

> 端口 13306 / 16379 是为了避开宿主机的本机 MySQL(3306) 与 Redis(6379)。

## 常用命令

```bash
cd docker
docker compose up -d        # 启动
docker compose ps           # 查看状态
docker compose logs -f      # 查看日志
docker compose down         # 停止（保留数据卷）
docker compose down -v      # 停止并清空数据卷（下次启动重新执行初始化 SQL）
```

## 连接信息（默认 `.env`）

| 项 | 值 |
|---|---|
| MySQL | `127.0.0.1:13306`，用户 `root`，密码 `yszx_dev_root`，库 `yszx` |
| Redis | `127.0.0.1:16379`，密码 `yszx_dev_redis` |
| MinIO API | `http://127.0.0.1:9000`，Access Key `yszxadmin`，Secret Key `yszx_dev_minio`，桶 `yszx` |
| MinIO 控制台 | `http://127.0.0.1:9001` |

## 注意

- 初始化 SQL **只在 `mysql-data` 数据卷为空时执行一次**。修改 `scripts/sql/` 后需 `docker compose down -v` 重建，或手工导入。
- 配置全部来自 `docker/.env`（模板见 `.env.example`），后端 `application-dev.yml` 的连接信息需与此保持一致。
- `/files/**` 直链：开发期由 Vite 代理转发到 `http://127.0.0.1:9000/{bucket}/{object}`（对应 04 文档约定）。
