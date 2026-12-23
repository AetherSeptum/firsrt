package com.yunshu.zhixue.security;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 仅超级管理员可访问（04 文档 D4-5：角色管理 5 个接口不设权限码，仅校验 role.code = super_admin）。
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RequireSuperAdmin {
}
