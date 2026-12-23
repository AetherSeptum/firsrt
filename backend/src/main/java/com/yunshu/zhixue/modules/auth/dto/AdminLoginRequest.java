package com.yunshu.zhixue.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * A-A01 后台登录入参：{@code { account: 用户名或手机号, password }}（Q4）。
 */
public record AdminLoginRequest(
        @NotBlank(message = "账号不能为空")
        @Size(max = 50, message = "账号长度不能超过 50 个字符")
        String account,

        @NotBlank(message = "密码不能为空")
        @Size(max = 100, message = "密码长度不合法")
        String password
) {
}
