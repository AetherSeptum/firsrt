package com.yunshu.zhixue.modules.system.dto;

/**
 * A-M01 后台用户列表项。
 */
public record UserListItemVO(
        Long id,
        String username,
        String mobile,
        String email,
        Long roleId,
        String roleName,
        String roleCode,
        Integer status,
        Integer isBuiltin,
        String lastLoginAt,
        String createdAt
) {
}
