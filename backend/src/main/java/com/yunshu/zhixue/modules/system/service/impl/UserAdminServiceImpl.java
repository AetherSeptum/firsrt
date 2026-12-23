package com.yunshu.zhixue.modules.system.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yunshu.zhixue.common.exception.BizException;
import com.yunshu.zhixue.common.exception.ErrorCode;
import com.yunshu.zhixue.common.exception.FieldErrorItem;
import com.yunshu.zhixue.common.response.PageResult;
import com.yunshu.zhixue.common.util.DateTimeUtil;
import com.yunshu.zhixue.config.AppProperties;
import com.yunshu.zhixue.modules.system.dto.RecentOperationVO;
import com.yunshu.zhixue.modules.system.dto.ResetPasswordVO;
import com.yunshu.zhixue.modules.system.dto.RoleOptionVO;
import com.yunshu.zhixue.modules.system.dto.UserBatchRequest;
import com.yunshu.zhixue.modules.system.dto.UserBatchStatusRequest;
import com.yunshu.zhixue.modules.system.dto.UserCreateRequest;
import com.yunshu.zhixue.modules.system.dto.UserDetailVO;
import com.yunshu.zhixue.modules.system.dto.UserListItemVO;
import com.yunshu.zhixue.modules.system.dto.UserUpdateRequest;
import com.yunshu.zhixue.modules.system.entity.AdminUser;
import com.yunshu.zhixue.modules.system.entity.OperationLog;
import com.yunshu.zhixue.modules.system.entity.Role;
import com.yunshu.zhixue.modules.system.entity.SystemSetting;
import com.yunshu.zhixue.modules.system.mapper.AdminUserMapper;
import com.yunshu.zhixue.modules.system.mapper.OperationLogMapper;
import com.yunshu.zhixue.modules.system.mapper.RoleMapper;
import com.yunshu.zhixue.modules.system.mapper.SystemSettingMapper;
import com.yunshu.zhixue.modules.system.service.UserAdminService;
import com.yunshu.zhixue.security.SecurityConstants;
import com.yunshu.zhixue.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserAdminServiceImpl implements UserAdminService {

    private static final int DEFAULT_PAGE_SIZE = 10;
    private static final int MAX_PAGE_SIZE = 100;
    private static final int RECENT_OPERATION_LIMIT = 10;

    private final AdminUserMapper adminUserMapper;
    private final RoleMapper roleMapper;
    private final OperationLogMapper operationLogMapper;
    private final SystemSettingMapper systemSettingMapper;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties appProperties;

    @Override
    public PageResult<UserListItemVO> list(String keyword, Long roleId, Integer status, int page, int pageSize) {
        int safePage = page < 1 ? 1 : page;
        int safeSize = pageSize < 1 ? DEFAULT_PAGE_SIZE : Math.min(pageSize, MAX_PAGE_SIZE);

        LambdaQueryWrapper<AdminUser> wrapper = new LambdaQueryWrapper<>();
        String kw = StringUtils.hasText(keyword) ? keyword.trim() : null;
        if (kw != null) {
            wrapper.and(w -> w.like(AdminUser::getUsername, kw).or().like(AdminUser::getMobile, kw));
        }
        if (roleId != null) {
            wrapper.eq(AdminUser::getRoleId, roleId);
        }
        if (status != null) {
            wrapper.eq(AdminUser::getStatus, status);
        }
        wrapper.orderByAsc(AdminUser::getId);

        Page<AdminUser> result = adminUserMapper.selectPage(new Page<>(safePage, safeSize), wrapper);
        Map<Long, Role> roleMap = loadRoles();
        List<UserListItemVO> list = result.getRecords().stream()
                .map(u -> toListItem(u, roleMap.get(u.getRoleId())))
                .toList();
        return PageResult.of(list, result.getTotal(), safePage, safeSize);
    }

    @Override
    public UserDetailVO detail(Long id) {
        AdminUser user = requireUser(id);
        Role role = roleMapper.selectById(user.getRoleId());
        SystemSetting avatarSetting = systemSettingMapper.selectOne(new LambdaQueryWrapper<SystemSetting>()
                .eq(SystemSetting::getConfigKey, "default_avatar")
                .last("LIMIT 1"));
        String avatarUrl = avatarSetting == null || !StringUtils.hasText(avatarSetting.getConfigValue())
                ? null : avatarSetting.getConfigValue();

        List<OperationLog> logs = operationLogMapper.selectList(new LambdaQueryWrapper<OperationLog>()
                .eq(OperationLog::getUserId, id)
                .orderByDesc(OperationLog::getCreatedAt)
                .orderByDesc(OperationLog::getId)
                .last("LIMIT " + RECENT_OPERATION_LIMIT));
        List<RecentOperationVO> recent = logs.stream()
                .map(l -> new RecentOperationVO(l.getId(), l.getAction(), l.getTargetType(), l.getTargetName(),
                        DateTimeUtil.formatShanghai(l.getCreatedAt())))
                .toList();

        return new UserDetailVO(
                user.getId(),
                user.getUsername(),
                user.getMobile(),
                user.getEmail(),
                user.getRoleId(),
                role == null ? null : role.getName(),
                role == null ? null : role.getCode(),
                user.getStatus(),
                user.getIsBuiltin(),
                DateTimeUtil.formatShanghai(user.getLastLoginAt()),
                DateTimeUtil.formatShanghai(user.getCreatedAt()),
                avatarUrl,
                recent
        );
    }

    @Override
    public List<RoleOptionVO> roleOptions() {
        return roleMapper.selectList(new LambdaQueryWrapper<Role>()
                        .ne(Role::getCode, SecurityConstants.ROLE_SUPER_ADMIN)
                        .orderByAsc(Role::getId))
                .stream()
                .map(r -> new RoleOptionVO(r.getId(), r.getName(), r.getCode()))
                .toList();
    }

    @Override
    public void create(UserCreateRequest request) {
        String username = request.username().trim();
        Role role = requireAssignableRole(request.roleId());
        if (SecurityConstants.ROLE_SUPER_ADMIN.equals(role.getCode())) {
            throw new BizException(ErrorCode.BUILTIN_PROTECTED, "超级管理员角色不可分配");
        }
        Long countByName = adminUserMapper.selectCount(new LambdaQueryWrapper<AdminUser>()
                .eq(AdminUser::getUsername, username));
        if (countByName != null && countByName > 0) {
            throw new BizException(ErrorCode.NAME_EXISTS, "用户名已存在");
        }
        Long countByMobile = adminUserMapper.selectCount(new LambdaQueryWrapper<AdminUser>()
                .eq(AdminUser::getMobile, request.mobile()));
        if (countByMobile != null && countByMobile > 0) {
            throw new BizException(ErrorCode.MOBILE_EXISTS, "手机号已存在");
        }

        AdminUser user = new AdminUser();
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setMobile(request.mobile());
        user.setEmail(normalizeEmail(request.email()));
        user.setRoleId(role.getId());
        user.setStatus(request.status());
        user.setIsBuiltin(0);
        try {
            adminUserMapper.insert(user);
        } catch (DataIntegrityViolationException e) {
            throw translateConstraint(e);
        }
    }

    @Override
    public void update(Long id, UserUpdateRequest request) {
        AdminUser user = requireUser(id);
        String username = request.username().trim();
        Role role = requireAssignableRole(request.roleId());

        boolean builtin = Integer.valueOf(1).equals(user.getIsBuiltin());
        if (SecurityConstants.ROLE_SUPER_ADMIN.equals(role.getCode())) {
            // 超管角色不可分配；内置账号角色只读（保持原角色时允许）
            if (!(builtin && Objects.equals(user.getRoleId(), role.getId()))) {
                throw new BizException(ErrorCode.BUILTIN_PROTECTED, "超级管理员角色不可分配");
            }
        }
        if (builtin && !Objects.equals(user.getRoleId(), request.roleId())) {
            throw new BizException(ErrorCode.BUILTIN_PROTECTED, "内置账号角色不可修改");
        }
        if (Objects.equals(id, SecurityUtils.currentUser().id()) && Integer.valueOf(0).equals(request.status())) {
            throw new BizException(ErrorCode.BUILTIN_PROTECTED, "当前登录账号不可禁用");
        }

        Long countByName = adminUserMapper.selectCount(new LambdaQueryWrapper<AdminUser>()
                .eq(AdminUser::getUsername, username)
                .ne(AdminUser::getId, id));
        if (countByName != null && countByName > 0) {
            throw new BizException(ErrorCode.NAME_EXISTS, "用户名已存在");
        }
        Long countByMobile = adminUserMapper.selectCount(new LambdaQueryWrapper<AdminUser>()
                .eq(AdminUser::getMobile, request.mobile())
                .ne(AdminUser::getId, id));
        if (countByMobile != null && countByMobile > 0) {
            throw new BizException(ErrorCode.MOBILE_EXISTS, "手机号已存在");
        }

        String newPasswordHash = null;
        if (StringUtils.hasText(request.newPassword())) {
            String pwd = request.newPassword();
            if (pwd.length() < 6 || pwd.length() > 20) {
                throw new BizException(ErrorCode.PARAM_INVALID, ErrorCode.PARAM_INVALID.getDefaultMessage(),
                        List.of(new FieldErrorItem("newPassword", "密码长度为 6~20 位")));
            }
            newPasswordHash = passwordEncoder.encode(pwd);
        }

        LambdaUpdateWrapper<AdminUser> update = new LambdaUpdateWrapper<AdminUser>()
                .eq(AdminUser::getId, id)
                .set(AdminUser::getUsername, username)
                .set(AdminUser::getMobile, request.mobile())
                .set(AdminUser::getEmail, normalizeEmail(request.email()))
                .set(AdminUser::getRoleId, request.roleId())
                .set(AdminUser::getStatus, request.status());
        if (newPasswordHash != null) {
            update.set(AdminUser::getPasswordHash, newPasswordHash);
        }
        try {
            adminUserMapper.update(null, update);
        } catch (DataIntegrityViolationException e) {
            throw translateConstraint(e);
        }
    }

    @Override
    public void batchStatus(UserBatchStatusRequest request) {
        List<Long> ids = distinctIds(request.ids());
        Long currentId = SecurityUtils.currentUser().id();
        if (ids.contains(currentId)) {
            throw new BizException(ErrorCode.BUILTIN_PROTECTED, "不可对当前登录账号执行启用/禁用操作");
        }
        List<AdminUser> users = adminUserMapper.selectBatchIds(ids);
        if (users.size() != ids.size()) {
            throw new BizException(ErrorCode.NOT_FOUND, "部分用户不存在或已被删除");
        }
        adminUserMapper.update(null, new LambdaUpdateWrapper<AdminUser>()
                .in(AdminUser::getId, ids)
                .set(AdminUser::getStatus, request.status()));
    }

    @Override
    public void delete(Long id) {
        AdminUser user = requireUser(id);
        if (Integer.valueOf(1).equals(user.getIsBuiltin())) {
            throw new BizException(ErrorCode.BUILTIN_PROTECTED, "内置账号不可删除");
        }
        if (Objects.equals(id, SecurityUtils.currentUser().id())) {
            throw new BizException(ErrorCode.BUILTIN_PROTECTED, "当前登录账号不可删除");
        }
        adminUserMapper.deleteById(id);
    }

    @Override
    public void batchDelete(UserBatchRequest request) {
        List<Long> ids = distinctIds(request.ids());
        Long currentId = SecurityUtils.currentUser().id();
        if (ids.contains(currentId)) {
            throw new BizException(ErrorCode.BUILTIN_PROTECTED, "当前登录账号不可删除");
        }
        List<AdminUser> users = adminUserMapper.selectBatchIds(ids);
        if (users.size() != ids.size()) {
            throw new BizException(ErrorCode.NOT_FOUND, "部分用户不存在或已被删除");
        }
        boolean hasBuiltin = users.stream().anyMatch(u -> Integer.valueOf(1).equals(u.getIsBuiltin()));
        if (hasBuiltin) {
            throw new BizException(ErrorCode.BUILTIN_PROTECTED, "内置账号不可删除");
        }
        adminUserMapper.deleteBatchIds(ids);
    }

    @Override
    public ResetPasswordVO resetPassword(Long id) {
        requireUser(id);
        String defaultPassword = appProperties.defaultPassword();
        if (!StringUtils.hasText(defaultPassword)) {
            throw new BizException(ErrorCode.INTERNAL_ERROR, "未配置默认密码");
        }
        adminUserMapper.update(null, new LambdaUpdateWrapper<AdminUser>()
                .eq(AdminUser::getId, id)
                .set(AdminUser::getPasswordHash, passwordEncoder.encode(defaultPassword)));
        return new ResetPasswordVO(defaultPassword);
    }

    private AdminUser requireUser(Long id) {
        AdminUser user = adminUserMapper.selectById(id);
        if (user == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "用户不存在");
        }
        return user;
    }

    private Role requireAssignableRole(Long roleId) {
        Role role = roleMapper.selectById(roleId);
        if (role == null) {
            throw new BizException(ErrorCode.PARAM_INVALID, ErrorCode.PARAM_INVALID.getDefaultMessage(),
                    List.of(new FieldErrorItem("roleId", "角色不存在或已被删除")));
        }
        return role;
    }

    private Map<Long, Role> loadRoles() {
        return roleMapper.selectList(null).stream()
                .collect(Collectors.toMap(Role::getId, Function.identity(), (a, b) -> a));
    }

    private UserListItemVO toListItem(AdminUser u, Role role) {
        return new UserListItemVO(
                u.getId(),
                u.getUsername(),
                u.getMobile(),
                u.getEmail(),
                u.getRoleId(),
                role == null ? null : role.getName(),
                role == null ? null : role.getCode(),
                u.getStatus(),
                u.getIsBuiltin(),
                DateTimeUtil.formatShanghai(u.getLastLoginAt()),
                DateTimeUtil.formatShanghai(u.getCreatedAt())
        );
    }

    private List<Long> distinctIds(List<Long> ids) {
        LinkedHashSet<Long> set = new LinkedHashSet<>();
        for (Long id : ids) {
            if (id == null || id <= 0) {
                throw new BizException(ErrorCode.PARAM_INVALID);
            }
            set.add(id);
        }
        return new ArrayList<>(set);
    }

    private String normalizeEmail(String email) {
        return StringUtils.hasText(email) ? email.trim() : null;
    }

    private BizException translateConstraint(DataIntegrityViolationException e) {
        String msg = e.getMessage() == null ? "" : e.getMessage().toLowerCase();
        if (msg.contains("uk_admin_user_username")) {
            return new BizException(ErrorCode.NAME_EXISTS, "用户名已存在");
        }
        if (msg.contains("uk_admin_user_mobile")) {
            return new BizException(ErrorCode.MOBILE_EXISTS, "手机号已存在");
        }
        return new BizException(ErrorCode.CONFLICT);
    }
}
