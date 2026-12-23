package com.yunshu.zhixue.security;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * 令牌状态存储（Redis，04 §2.2 / §2.12）：
 * <ul>
 *   <li>刷新令牌有效态：{@code token:refresh:{aud}:{jti}} → userId，TTL 同刷新令牌，轮换/登出即删除；</li>
 *   <li>访问令牌黑名单：{@code token:blacklist:{jti}}，TTL 至令牌过期。</li>
 * </ul>
 */
@Component
@RequiredArgsConstructor
public class TokenStore {

    private static final String REFRESH_KEY = "token:refresh:%s:%s";
    private static final String BLACKLIST_KEY = "token:blacklist:%s";

    private final StringRedisTemplate redisTemplate;

    public void saveRefreshToken(String audience, String jti, Long userId, Duration ttl) {
        redisTemplate.opsForValue().set(REFRESH_KEY.formatted(audience, jti), String.valueOf(userId), ttl);
    }

    public boolean isRefreshTokenActive(String audience, String jti) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(REFRESH_KEY.formatted(audience, jti)));
    }

    public void revokeRefreshToken(String audience, String jti) {
        redisTemplate.delete(REFRESH_KEY.formatted(audience, jti));
    }

    public void blacklistAccessToken(String jti, Duration ttl) {
        if (ttl != null && !ttl.isNegative() && !ttl.isZero()) {
            redisTemplate.opsForValue().set(BLACKLIST_KEY.formatted(jti), "1", ttl);
        }
    }

    public boolean isBlacklisted(String jti) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(BLACKLIST_KEY.formatted(jti)));
    }
}
