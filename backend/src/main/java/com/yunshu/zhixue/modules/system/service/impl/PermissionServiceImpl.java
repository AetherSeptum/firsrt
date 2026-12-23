package com.yunshu.zhixue.modules.system.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.yunshu.zhixue.modules.system.entity.Permission;
import com.yunshu.zhixue.modules.system.entity.RolePermission;
import com.yunshu.zhixue.modules.system.mapper.PermissionMapper;
import com.yunshu.zhixue.modules.system.mapper.RolePermissionMapper;
import com.yunshu.zhixue.modules.system.service.PermissionService;
import com.yunshu.zhixue.security.SecurityConstants;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PermissionServiceImpl implements PermissionService {

    private static final int TYPE_OPERATION = 2;

    private final PermissionMapper permissionMapper;
    private final RolePermissionMapper rolePermissionMapper;

    @Override
    public List<String> listAllLeafCodes() {
        return permissionMapper.selectList(new LambdaQueryWrapper<Permission>()
                        .eq(Permission::getType, TYPE_OPERATION)
                        .orderByAsc(Permission::getId))
                .stream()
                .map(Permission::getCode)
                .toList();
    }

    @Override
    public List<String> listLeafCodesByRoleId(Long roleId) {
        List<Long> permissionIds = rolePermissionMapper.selectList(new LambdaQueryWrapper<RolePermission>()
                        .eq(RolePermission::getRoleId, roleId))
                .stream()
                .map(RolePermission::getPermissionId)
                .toList();
        if (permissionIds.isEmpty()) {
            return List.of();
        }
        return permissionMapper.selectList(new LambdaQueryWrapper<Permission>()
                        .in(Permission::getId, permissionIds)
                        .eq(Permission::getType, TYPE_OPERATION)
                        .orderByAsc(Permission::getId))
                .stream()
                .map(Permission::getCode)
                .toList();
    }

    @Override
    public List<String> resolvePermissions(String roleCode, Long roleId) {
        if (SecurityConstants.ROLE_SUPER_ADMIN.equals(roleCode)) {
            return listAllLeafCodes();
        }
        return listLeafCodesByRoleId(roleId);
    }
}
