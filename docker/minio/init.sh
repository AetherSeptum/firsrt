#!/bin/sh
# MinIO 一次性初始化：创建业务桶 + 开放匿名只读下载
# 匿名只读使浏览器可直接访问 /files/yszx/{yyyy/MM/dd}/{uuid}.{ext}（经网关/开发代理转发到 MinIO）
set -e

mc alias set local "$MINIO_ENDPOINT" "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD"
mc mb --ignore-existing "local/$MINIO_BUCKET"
mc anonymous set download "local/$MINIO_BUCKET"

echo "[minio-init] bucket '$MINIO_BUCKET' ready (anonymous download enabled)"
