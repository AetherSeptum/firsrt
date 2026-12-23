package com.yunshu.zhixue.modules.system.dto;

/**
 * A-M07 重置密码响应：回传明文默认密码一次（不落库、不可再查，X4）。
 */
public record ResetPasswordVO(String defaultPassword) {
}
