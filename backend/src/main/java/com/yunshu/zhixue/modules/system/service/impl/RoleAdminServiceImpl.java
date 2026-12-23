package com.yunshu.zhixue.modules.system.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.yunshu.zhixue.common.exception.BizException;
import com.yunshu.zhixue.common.exception.ErrorCode;
import com.yunshu.zhixue.common.util.DateTimeUtil;
import com.yunshu.zhixue.modules.system.dto.PermissionLeafVO;
import com.yunshu.zhixue.modules.system.dto.PermissionSaveRequest;
import com.yunshu.zhixue.modules.system.dto.PermissionTreeGroupVO;
import com.yunshu.zhixue.modules.system.dto.RoleCreateRequest;
import com.yunshu.zhixue.modules.system.dto.RoleListVO;
import com.yunshu.zhixue.modules.system.entity.AdminUser;
import com.yunshu.zhixue.modules.system.entity.Permission;
import com.yunshu.zhixue.modules.system.entity.Role;
import com.yunshu.zhixue.modules.system.entity.RolePermission;
import com.yunshu.zhixue.modules.system.mapper.AdminUserMapper;
import com.yunshu.zhixue.modules.system.mapper.PermissionMapper;
import com.yunshu.zhixue.modules.system.mapper.RoleMapper;
import com.yunshu.zhixue.modules.system.mapper.RolePermissionMapper;
import com.yunshu.zhixue.modules.system.service.PermissionService;
import com.yunshu.zhixue.modules.system.service.RoleAdminService;
import com.yunshu.zhixue.security.SecurityConstants;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoleAdminServiceImpl implements RoleAdminService {

    private static final int TYPE_GROUP = 1;
    private static final int TYPE_OPERATION = 2;

    private final RoleMapper roleMapper;
    private final PermissionMapper permissionMapper;
    private final RolePermissionMapper rolePermissionMapper;
    private final AdminUserMapper adminUserMapper;
    private final PermissionService permissionService;

    @Override
    public List<RoleListVO> listRoles() {
        List<Role> roles = roleMapper.selectList(new LambdaQueryWrapper<Role>().orderByAsc(Role::getId));
        List<RoleListVO> result = new ArrayList<>();
        for (Role role : roles) {
            Long userCount = adminUserMapper.selectCount(new LambdaQueryWrapper<AdminUser>()
                    .eq(AdminUser::getRoleId, role.getId()));
            boolean superAdmin = SecurityConstants.ROLE_SUPER_ADMIN.equals(role.getCode());
            result.add(new RoleListVO(
                    role.getId(),
                    role.getName(),
                    role.getCode(),
                    role.getDescription(),
                    userCount == null ? 0 : userCount,
                    superAdmin,
                    permissionService.resolvePermissions(role.getCode(), role.getId())
            ));
        }
        return result;
    }

    @Override
    public void createRole(RoleCreateRequest request) {
        String name = request.name().trim();
        String code = request.code().trim();
        Long count = roleMapper.selectCount(new LambdaQueryWrapper<Role>().eq(Role::getCode, code));
        if (count != null && count > 0) {
            throw new BizException(ErrorCode.NAME_EXISTS, "角色编码已存在");
        }
        Role role = new Role();
        role.setName(name);
        role.setCode(code);
        role.setDescription(request.description() == null || request.description().isBlank()
                ? null : request.description().trim());
        try {
            roleMapper.insert(role);
        } catch (DataIntegrityViolationException e) {
            throw new BizException(ErrorCode.NAME_EXISTS, "角色编码已存在");
        }
    }

    @Override
    public void deleteRole(Long id) {
        Role role = roleMapper.selectById(id);
        if (role == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "角色不存在");
        }
        if (SecurityConstants.ROLE_SUPER_ADMIN.equals(role.getCode())) {
            throw new BizException(ErrorCode.BUILTIN_PROTECTED, "超级管理员角色不可删除");
        }
        Long userCount = adminUserMapper.selectCount(new LambdaQueryWrapper<AdminUser>()
                .eq(AdminUser::getRoleId, id));
        if (userCount != null && userCount > 0) {
            throw new BizException(ErrorCode.ROLE_IN_USE);
        }
        roleMapper.deleteById(id);
    }

    @Override
    public List<PermissionTreeGroupVO> permissionTree(Long roleId) {
        Set<Long> checkedIds = new HashSet<>();
        boolean superAdmin = false;
        if (roleId != null) {
            Role role = roleMapper.selectById(roleId);
            if (role == null) {
                throw new BizException(ErrorCode.NOT_FOUND, "角色不存在");
            }
            superAdmin = SecurityConstants.ROLE_SUPER_ADMIN.equals(role.getCode());
            if (!superAdmin) {
                rolePermissionMapper.selectList(new LambdaQueryWrapper<RolePermission>()
                                .eq(RolePermission::getRoleId, roleId))
                        .forEach(rp -> checkedIds.add(rp.getPermissionId()));
            }
        }

        List<Permission> all = permissionMapper.selectList(new LambdaQueryWrapper<Permission>()
                .orderByAsc(Permission::getSortOrder)
                .orderByAsc(Permission::getId));
        List<Permission> groups = all.stream().filter(p -> Integer.valueOf(TYPE_GROUP).equals(p.getType())).toList();
        Map<Long, List<Permission>> leafByParent = all.stream()
                .filter(p -> Integer.valueOf(TYPE_OPERATION).equals(p.getType()))
                .collect(Collectors.groupingBy(Permission::getParentId));

        List<PermissionTreeGroupVO> result = new ArrayList<>();
        for (Permission group : groups) {
            List<PermissionLeafVO> leaves = new ArrayList<>();
            for (Permission leaf : leafByParent.getOrDefault(group.getId(), List.of())) {
                boolean checked = superAdmin || checkedIds.contains(leaf.getId());
                leaves.add(new PermissionLeafVO(leaf.getId(), leaf.getName(), leaf.getCode(), checked));
            }
            result.add(new PermissionTreeGroupVO(group.getId(), group.getName(), group.getCode(), leaves));
        }
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void savePermissions(Long roleId, PermissionSaveRequest request) {
        Role role = roleMapper.selectById(roleId);
        if (role == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "角色不存在");
        }
        if (SecurityConstants.ROLE_SUPER_ADMIN.equals(role.getCode())) {
            throw new BizException(ErrorCode.BUILTIN_PROTECTED, "超级管理员角色权限不可编辑");
        }

        LinkedHashSet<Long> leafIds = new LinkedHashSet<>();
        if (request.permissionIds() != null) {
            for (Long pid : request.permissionIds()) {
                if (pid == null || pid <= 0) {
                    throw new BizException(ErrorCode.PERMISSION_SAVE_FAILED);
                }
                leafIds.add(pid);
            }
        }

        List<Permission> leaves = leafIds.isEmpty() ? List.of() : permissionMapper.selectBatchIds(leafIds);
        if (leaves.size() != leafIds.size()
                || leaves.stream().anyMatch(p -> !Integer.valueOf(TYPE_OPERATION).equals(p.getType()))) {
            throw new BizException(ErrorCode.PERMISSION_SAVE_FAILED);
        }

        Set<Long> groupIds = leaves.stream()
                .map(Permission::getParentId)
                .filter(id -> id != null)
                .collect(Collectors.toCollection(LinkedHashSet::new));
        List<Permission> groups = groupIds.isEmpty() ? List.of() : permissionMapper.selectBatchIds(groupIds);
        if (groups.size() != groupIds.size()
                || groups.stream().anyMatch(p -> !Integer.valueOf(TYPE_GROUP).equals(p.getType()))) {
            throw new BizException(ErrorCode.PERMISSION_SAVE_FAILED);
        }

        try {
            // 全量覆盖：物理删除旧关联后插入新关联（含「组内至少一个叶子被授权」的组节点行）
            rolePermissionMapper.delete(new LambdaQueryWrapper<RolePermission>()
                    .eq(RolePermission::getRoleId, roleId));
            for (Permission leaf : leaves) {
                insertRolePermission(roleId, leaf.getId());
            }
            for (Permission group : groups) {
                insertRolePermission(roleId, group.getId());
            }
        } catch (DataAccessException e) {
            throw new BizException(ErrorCode.PERMISSION_SAVE_FAILED);
        }
    }

    private void insertRolePermission(Long roleId, Long permissionId) {
        RolePermission rp = new RolePermission();
        rp.setRoleId(roleId);
        rp.setPermissionId(permissionId);
        rp.setCreatedAt(DateTimeUtil.nowUtc());
        rolePermissionMapper.insert(rp);
    }
}
