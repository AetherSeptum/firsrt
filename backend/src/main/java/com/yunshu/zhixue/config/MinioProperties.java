package com.yunshu.zhixue.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * MinIO 连接配置（app.minio.*），连接信息与密钥只存在于配置/环境变量，不落库。
 */
@ConfigurationProperties(prefix = "app.minio")
public record MinioProperties(String endpoint, String accessKey, String secretKey, String bucket) {
}
