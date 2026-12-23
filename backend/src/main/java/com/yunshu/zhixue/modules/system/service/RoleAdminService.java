package com.yunshu.zhixue.modules.system.service;

import com.yunshu.zhixue.modules.system.dto.PermissionSaveRequest;
import com.yunshu.zhixue.modules.system.dto.PermissionTreeGroupVO;
import com.yunshu.zhixue.modules.system.dto.RoleCreateRequest;
import com.yunshu.zhixue.modules.system.dto.RoleListVO;

import java.util.List;

/**
 * 角色与权限管理服务（04 §5.10，A-L01 ~ A-L05，仅超级管理员）。
 */
public interface RoleAdminService {

    List<RoleListVO> listRoles();

    void createRole(RoleCreateRequest request);

    void deleteRole(Long id);

    List<PermissionTreeGroupVO> permissionTree(Long roleId);

    void savePermissions(Long roleId, PermissionSaveRequest request);
}
