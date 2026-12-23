package com.yunshu.zhixue.modules.auth.controller.admin;

import com.yunshu.zhixue.common.response.ApiResponse;
import com.yunshu.zhixue.common.util.IpUtil;
import com.yunshu.zhixue.modules.auth.dto.AdminLoginRequest;
import com.yunshu.zhixue.modules.auth.dto.AdminProfileVO;
import com.yunshu.zhixue.modules.auth.dto.TokenPairVO;
import com.yunshu.zhixue.modules.auth.service.AdminAuthService;
import com.yunshu.zhixue.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 管理端后台认证接口（A-A01 ~ A-A04），前缀 /api/admin/v1/auth。
 */
@Tag(name = "管理端-后台认证")
@RestController
@RequestMapping("/api/admin/v1/auth")
@RequiredArgsConstructor
public class AdminAuthController {

    private static final String BEARER_PREFIX = "Bearer ";
    private static final String HEADER_REFRESH_TOKEN = "X-Refresh-Token";

    private final AdminAuthService adminAuthService;

    @Operation(summary = "A-A01 后台登录（公开）")
    @PostMapping("/login")
    public ApiResponse<TokenPairVO> login(@Valid @RequestBody AdminLoginRequest request, HttpServletRequest httpRequest) {
        return ApiResponse.ok(adminAuthService.login(request, IpUtil.getClientIp(httpRequest)));
    }

    @Operation(summary = "A-A02 刷新令牌（公开，携带 X-Refresh-Token）")
    @PostMapping("/refresh")
    public ApiResponse<TokenPairVO> refresh(
            @RequestHeader(value = HEADER_REFRESH_TOKEN, required = false) String refreshToken) {
        return ApiResponse.ok(adminAuthService.refresh(refreshToken));
    }

    @Operation(summary = "A-A03 登出（携带 X-Refresh-Token，幂等）")
    @PostMapping("/logout")
    public ApiResponse<Void> logout(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
            @RequestHeader(value = HEADER_REFRESH_TOKEN, required = false) String refreshToken,
            HttpServletRequest httpRequest) {
        String accessToken = authorization != null && authorization.startsWith(BEARER_PREFIX)
                ? authorization.substring(BEARER_PREFIX.length()) : null;
        adminAuthService.logout(accessToken, refreshToken, IpUtil.getClientIp(httpRequest));
        return ApiResponse.ok();
    }

    @Operation(summary = "A-A04 当前管理员信息（登录即可）")
    @GetMapping("/profile")
    public ApiResponse<AdminProfileVO> profile() {
        return ApiResponse.ok(adminAuthService.profile(SecurityUtils.currentUser()));
    }
}
