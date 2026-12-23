package com.yunshu.zhixue.modules.auth.dto;

import java.util.List;

/**
 * A-A04 当前管理员信息：{@code { id, account, roleId, roleName, roleCode, permissions[] }}。
 * 超管（super_admin）返回全部 33 个叶子权限码。
 */
public record AdminProfileVO(
        Long id,
        String account,
        Long roleId,
        String roleName,
        String roleCode,
        List<String> permissions
) {
}
