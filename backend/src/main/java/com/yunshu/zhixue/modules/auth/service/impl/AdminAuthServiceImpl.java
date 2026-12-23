package com.yunshu.zhixue.modules.auth.service.impl;

import com.yunshu.zhixue.common.exception.BizException;
import com.yunshu.zhixue.common.exception.ErrorCode;
import com.yunshu.zhixue.modules.auth.dto.AdminLoginRequest;
import com.yunshu.zhixue.modules.auth.dto.AdminProfileVO;
import com.yunshu.zhixue.modules.auth.dto.TokenPairVO;
import com.yunshu.zhixue.modules.auth.service.AdminAuthService;
import com.yunshu.zhixue.modules.system.entity.AdminUser;
import com.yunshu.zhixue.modules.system.service.AdminUserService;
import com.yunshu.zhixue.modules.system.service.OperationLogService;
import com.yunshu.zhixue.security.JwtTokenProvider;
import com.yunshu.zhixue.security.LoginUser;
import com.yunshu.zhixue.security.TokenStore;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

/**
 * 管理端认证实现：登录（失败计数 5 次锁 5 分钟）、刷新令牌轮换、登出（访问令牌黑名单 + 刷新令牌失效，幂等）、当前管理员信息。
 */
@Service
@RequiredArgsConstructor
public class AdminAuthServiceImpl implements AdminAuthService {

    private static final int MAX_LOGIN_FAILURES = 5;
    private static final Duration LOCK_TTL = Duration.ofMinutes(5);
    private static final String LOGIN_FAIL_KEY = "login:fail:%s";
    private static final String ACTION_LOGIN = "登录";
    private static final String ACTION_LOGOUT = "登出";
    private static final String TARGET_LOGIN_SESSION = "登录会话";

    private final AdminUserService adminUserService;
    private final OperationLogService operationLogService;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final TokenStore tokenStore;
    private final StringRedisTemplate redisTemplate;

    @Override
    public TokenPairVO login(AdminLoginRequest request, String ip) {
        String account = request.account().trim();
        String failKey = LOGIN_FAIL_KEY.formatted(account);

        String failCount = redisTemplate.opsForValue().get(failKey);
        if (failCount != null && Integer.parseInt(failCount) >= MAX_LOGIN_FAILURES) {
            throw new BizException(ErrorCode.ADMIN_LOCKED);
        }

        AdminUser user = adminUserService.findByAccount(account);
        if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            Long count = redisTemplate.opsForValue().increment(failKey);
            redisTemplate.expire(failKey, LOCK_TTL);
            if (count != null && count >= MAX_LOGIN_FAILURES) {
                throw new BizException(ErrorCode.ADMIN_LOCKED);
            }
            throw new BizException(ErrorCode.ADMIN_BAD_CREDENTIALS);
        }
        if (!Integer.valueOf(1).equals(user.getStatus())) {
            throw new BizException(ErrorCode.ADMIN_DISABLED);
        }

        redisTemplate.delete(failKey);
        adminUserService.updateLastLoginAt(user.getId(), LocalDateTime.now(ZoneOffset.UTC));
        operationLogService.record(user.getId(), user.getUsername(), ACTION_LOGIN, TARGET_LOGIN_SESSION,
                "运营后台登录", ip);
        return issueTokens(user);
    }

    @Override
    public TokenPairVO refresh(String refreshToken) {
        if (!StringUtils.hasText(refreshToken)) {
            throw new BizException(ErrorCode.UNAUTHORIZED);
        }
        try {
            Claims claims = tokenProvider.parse(refreshToken, JwtTokenProvider.AUD_ADMIN);
            if (!JwtTokenProvider.TYPE_REFRESH.equals(claims.get(JwtTokenProvider.CLAIM_TYPE))) {
                throw new BizException(ErrorCode.UNAUTHORIZED);
            }
            String jti = claims.getId();
            if (!tokenStore.isRefreshTokenActive(JwtTokenProvider.AUD_ADMIN, jti)) {
                throw new BizException(ErrorCode.UNAUTHORIZED);
            }
            // 轮换：旧 refreshToken 立即失效
            tokenStore.revokeRefreshToken(JwtTokenProvider.AUD_ADMIN, jti);

            AdminUser user = adminUserService.getActiveById(Long.valueOf(claims.getSubject()));
            if (user == null || !Integer.valueOf(1).equals(user.getStatus())) {
                throw new BizException(ErrorCode.UNAUTHORIZED);
            }
            return issueTokens(user);
        } catch (JwtException | IllegalArgumentException e) {
            throw new BizException(ErrorCode.UNAUTHORIZED);
        }
    }

    @Override
    public void logout(String accessToken, String refreshToken, String ip) {
        if (StringUtils.hasText(accessToken)) {
            try {
                Claims claims = tokenProvider.parse(accessToken, JwtTokenProvider.AUD_ADMIN);
                long remainMillis = claims.getExpiration().getTime() - System.currentTimeMillis();
                if (remainMillis > 0) {
                    tokenStore.blacklistAccessToken(claims.getId(), Duration.ofMillis(remainMillis));
                }
                AdminUser user = adminUserService.getActiveById(Long.valueOf(claims.getSubject()));
                if (user != null) {
                    operationLogService.record(user.getId(), user.getUsername(), ACTION_LOGOUT,
                            TARGET_LOGIN_SESSION, "运营后台登出", ip);
                }
            } catch (JwtException | IllegalArgumentException ignored) {
                // 令牌已失效时登出保持幂等
            }
        }
        if (StringUtils.hasText(refreshToken)) {
            try {
                Claims claims = tokenProvider.parse(refreshToken, JwtTokenProvider.AUD_ADMIN);
                tokenStore.revokeRefreshToken(JwtTokenProvider.AUD_ADMIN, claims.getId());
            } catch (JwtException | IllegalArgumentException ignored) {
                // 同上
            }
        }
    }

    @Override
    public AdminProfileVO profile(LoginUser loginUser) {
        return new AdminProfileVO(loginUser.id(), loginUser.account(), loginUser.roleId(),
                loginUser.roleName(), loginUser.roleCode(), List.copyOf(loginUser.permissions()));
    }

    private TokenPairVO issueTokens(AdminUser user) {
        String accessToken = tokenProvider.createAccessToken(JwtTokenProvider.AUD_ADMIN, user.getId(), user.getUsername());
        String refreshToken = tokenProvider.createRefreshToken(JwtTokenProvider.AUD_ADMIN, user.getId(), user.getUsername());
        String refreshJti = tokenProvider.parse(refreshToken, JwtTokenProvider.AUD_ADMIN).getId();
        tokenStore.saveRefreshToken(JwtTokenProvider.AUD_ADMIN, refreshJti, user.getId(), tokenProvider.refreshTtl());
        return new TokenPairVO(accessToken, refreshToken, tokenProvider.accessTtlSeconds());
    }
}
