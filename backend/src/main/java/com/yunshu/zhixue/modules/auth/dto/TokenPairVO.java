package com.yunshu.zhixue.modules.auth.dto;

/**
 * 双令牌响应：accessToken（TTL 2h）+ refreshToken（TTL 14d，滚动续期），expiresIn 为访问令牌有效秒数。
 */
public record TokenPairVO(String accessToken, String refreshToken, long expiresIn) {
}
