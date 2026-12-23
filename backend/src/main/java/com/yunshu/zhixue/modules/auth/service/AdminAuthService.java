package com.yunshu.zhixue.modules.auth.service;

import com.yunshu.zhixue.modules.auth.dto.AdminLoginRequest;
import com.yunshu.zhixue.modules.auth.dto.AdminProfileVO;
import com.yunshu.zhixue.modules.auth.dto.TokenPairVO;
import com.yunshu.zhixue.security.LoginUser;

/**
 * 管理端认证服务（A-A01 ~ A-A04）。
 */
public interface AdminAuthService {

    TokenPairVO login(AdminLoginRequest request, String ip);

    TokenPairVO refresh(String refreshToken);

    void logout(String accessToken, String refreshToken, String ip);

    AdminProfileVO profile(LoginUser loginUser);
}
