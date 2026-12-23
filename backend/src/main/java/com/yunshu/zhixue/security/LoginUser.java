package com.yunshu.zhixue.security;

import java.util.Set;

/**
 * 当前登录管理员上下文：每次请求由管理端 JWT 过滤器按 sub 从数据库装载（04 §2.8 X9）。
 *
 * @param id           admin_user.id
 * @param account      admin_user.username
 * @param roleId       role.id
 * @param roleName     role.name
 * @param roleCode     role.code（超管为 super_admin）
 * @param permissions  该角色叶子权限码集合
 */
public record LoginUser(Long id, String account, Long roleId, String roleName, String roleCode, Set<String> permissions) {

    public boolean isSuperAdmin() {
        return SecurityConstants.ROLE_SUPER_ADMIN.equals(roleCode);
    }
}
