package com.yunshu.zhixue.security;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 管理端接口权限校验注解（04 文档 §2.8）：标注所需叶子权限码，如 {@code @RequirePermission("user:view")}。
 * <p>切面按当前管理员角色装载的权限码集合校验（超级管理员放行）；无权限返回 403 + 10002。</p>
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RequirePermission {

    /** 所需叶子权限码（04 附录 A），如 user:view */
    String value();
}
