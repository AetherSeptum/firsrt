package com.yunshu.zhixue.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/**
 * JWT 配置（app.jwt.*）：双端（admin / portal）使用各自独立的签发密钥，令牌互不通用（02 D7/D12）。
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(String adminSecret, String portalSecret, Duration accessTtl, Duration refreshTtl) {
}
