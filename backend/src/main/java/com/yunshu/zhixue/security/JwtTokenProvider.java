package com.yunshu.zhixue.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Set;
import java.util.UUID;

/**
 * JWT 签发与解析（04 §2.2）。
 * <p>访问令牌声明：sub（用户 id）/ aud（portal|admin）/ account / jti / typ=access；刷新令牌多 typ=refresh。
 * 两端使用不同密钥，令牌互不通用。</p>
 */
@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

    public static final String AUD_ADMIN = "admin";
    public static final String AUD_PORTAL = "portal";
    public static final String TYPE_ACCESS = "access";
    public static final String TYPE_REFRESH = "refresh";
    public static final String CLAIM_TYPE = "typ";
    public static final String CLAIM_ACCOUNT = "account";

    private final JwtProperties properties;

    public String createAccessToken(String audience, Long userId, String account) {
        return build(audience, userId, account, TYPE_ACCESS, properties.accessTtl().toMillis());
    }

    public String createRefreshToken(String audience, Long userId, String account) {
        return build(audience, userId, account, TYPE_REFRESH, properties.refreshTtl().toMillis());
    }

    /**
     * 校验签名与受众并返回 Claims；令牌非法、过期、受众不符时抛出 {@link JwtException}。
     */
    public Claims parse(String token, String expectedAudience) throws JwtException {
        Claims claims = Jwts.parser()
                .verifyWith(secretKey(expectedAudience))
                .build()
                .parseSignedClaims(token)
                .getPayload();
        Set<String> audience = claims.getAudience();
        if (audience == null || !audience.contains(expectedAudience)) {
            throw new JwtException("令牌受众不符");
        }
        return claims;
    }

    public long accessTtlSeconds() {
        return properties.accessTtl().toSeconds();
    }

    public java.time.Duration refreshTtl() {
        return properties.refreshTtl();
    }

    private String build(String audience, Long userId, String account, String type, long ttlMillis) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .audience().add(audience).and()
                .claim(CLAIM_ACCOUNT, account)
                .claim(CLAIM_TYPE, type)
                .id(UUID.randomUUID().toString())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(ttlMillis)))
                .signWith(secretKey(audience), Jwts.SIG.HS256)
                .compact();
    }

    private SecretKey secretKey(String audience) {
        String secret = AUD_PORTAL.equals(audience) ? properties.portalSecret() : properties.adminSecret();
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }
}
