package com.yunshu.zhixue.security;

import com.yunshu.zhixue.common.exception.BizException;
import com.yunshu.zhixue.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.springframework.stereotype.Component;

/**
 * RBAC 权限校验切面（04 文档 §2.8）：拦截 {@link RequirePermission} 与 {@link RequireSuperAdmin}。
 * <p>权限上下文由 {@link AdminJwtAuthenticationFilter} 每请求从数据库装载；超级管理员拥有全部权限。</p>
 */
@Aspect
@Component
@RequiredArgsConstructor
public class PermissionAspect {

    @Before("@annotation(requirePermission)")
    public void beforeRequirePermission(RequirePermission requirePermission) {
        LoginUser user = SecurityUtils.currentUser();
        if (user.isSuperAdmin()) {
            return;
        }
        if (user.permissions() == null || !user.permissions().contains(requirePermission.value())) {
            throw new BizException(ErrorCode.FORBIDDEN);
        }
    }

    @Before("@annotation(com.yunshu.zhixue.security.RequireSuperAdmin)")
    public void beforeRequireSuperAdmin() {
        LoginUser user = SecurityUtils.currentUser();
        if (!user.isSuperAdmin()) {
            throw new BizException(ErrorCode.FORBIDDEN);
        }
    }
}
