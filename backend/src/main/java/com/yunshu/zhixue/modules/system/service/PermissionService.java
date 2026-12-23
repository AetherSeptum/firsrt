package com.yunshu.zhixue.modules.system.service;

import java.util.List;

/**
 * 权限服务（system 模块对外接口）：权限码的装载口径见 04 文档 §2.8（X9）与 A-A04。
 */
public interface PermissionService {

    /** 全部叶子权限码（permission.type = 2），按 id 升序 */
    List<String> listAllLeafCodes();

    /** 指定角色经 role_permission 获得的叶子权限码，按 id 升序 */
    List<String> listLeafCodesByRoleId(Long roleId);

    /** 按角色解析权限码：超级管理员（super_admin）直接返回全部叶子权限码，不查 role_permission */
    List<String> resolvePermissions(String roleCode, Long roleId);
}
