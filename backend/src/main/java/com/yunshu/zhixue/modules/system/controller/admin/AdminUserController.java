package com.yunshu.zhixue.modules.system.controller.admin;

import com.yunshu.zhixue.common.response.ApiResponse;
import com.yunshu.zhixue.common.response.PageResult;
import com.yunshu.zhixue.modules.system.dto.ResetPasswordVO;
import com.yunshu.zhixue.modules.system.dto.RoleOptionVO;
import com.yunshu.zhixue.modules.system.dto.UserBatchRequest;
import com.yunshu.zhixue.modules.system.dto.UserBatchStatusRequest;
import com.yunshu.zhixue.modules.system.dto.UserCreateRequest;
import com.yunshu.zhixue.modules.system.dto.UserDetailVO;
import com.yunshu.zhixue.modules.system.dto.UserListItemVO;
import com.yunshu.zhixue.modules.system.dto.UserUpdateRequest;
import com.yunshu.zhixue.modules.system.entity.AdminUser;
import com.yunshu.zhixue.modules.system.service.AdminUserService;
import com.yunshu.zhixue.modules.system.service.UserAdminService;
import com.yunshu.zhixue.security.RequirePermission;
import com.yunshu.zhixue.support.OperationLogRecorder;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 管理端用户管理接口（A-M01 ~ A-M09），前缀 /api/admin/v1/users。
 */
@Tag(name = "管理端-用户管理")
@RestController
@RequestMapping("/api/admin/v1/users")
@RequiredArgsConstructor
public class AdminUserController {

    private static final String TARGET_USER = "后台用户";

    private final UserAdminService userAdminService;
    private final AdminUserService adminUserService;
    private final OperationLogRecorder operationLogRecorder;

    @Operation(summary = "A-M01 用户列表")
    @RequirePermission("user:view")
    @GetMapping
    public ApiResponse<PageResult<UserListItemVO>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long roleId,
            @RequestParam(required = false) Integer status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        return ApiResponse.ok(userAdminService.list(keyword, roleId, status, page, pageSize));
    }

    @Operation(summary = "A-M09 角色下拉选项（排除超管角色）")
    @RequirePermission("user:view")
    @GetMapping("/role-options")
    public ApiResponse<List<RoleOptionVO>> roleOptions() {
        return ApiResponse.ok(userAdminService.roleOptions());
    }

    @Operation(summary = "A-M08 用户详情 + 最近操作")
    @RequirePermission("user:view")
    @GetMapping("/{id}/detail")
    public ApiResponse<UserDetailVO> detail(@PathVariable Long id) {
        return ApiResponse.ok(userAdminService.detail(id));
    }

    @Operation(summary = "A-M02 新增后台用户")
    @RequirePermission("user:add")
    @PostMapping
    public ApiResponse<Void> create(@Valid @RequestBody UserCreateRequest request, HttpServletRequest httpRequest) {
        userAdminService.create(request);
        operationLogRecorder.record("新增", TARGET_USER, request.username().trim(), httpRequest);
        return ApiResponse.ok();
    }

    @Operation(summary = "A-M03 编辑用户")
    @RequirePermission("user:edit")
    @PutMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Long id,
                                    @Valid @RequestBody UserUpdateRequest request,
                                    HttpServletRequest httpRequest) {
        userAdminService.update(id, request);
        operationLogRecorder.record("修改", TARGET_USER, request.username().trim(), httpRequest);
        return ApiResponse.ok();
    }

    @Operation(summary = "A-M04 批量启用/禁用")
    @RequirePermission("user:edit")
    @PutMapping("/batch-status")
    public ApiResponse<Void> batchStatus(@Valid @RequestBody UserBatchStatusRequest request,
                                         HttpServletRequest httpRequest) {
        userAdminService.batchStatus(request);
        operationLogRecorder.record("禁用启用", TARGET_USER, request.ids().size() + " 个用户", httpRequest);
        return ApiResponse.ok();
    }

    @Operation(summary = "A-M05 删除用户（逻辑删除）")
    @RequirePermission("user:disable")
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id, HttpServletRequest httpRequest) {
        AdminUser user = adminUserService.getActiveById(id);
        String targetName = user == null ? "#" + id : user.getUsername();
        userAdminService.delete(id);
        operationLogRecorder.record("删除", TARGET_USER, targetName, httpRequest);
        return ApiResponse.ok();
    }

    @Operation(summary = "A-M06 批量删除用户（逻辑删除）")
    @RequirePermission("user:disable")
    @DeleteMapping("/batch")
    public ApiResponse<Void> batchDelete(@Valid @RequestBody UserBatchRequest request,
                                         HttpServletRequest httpRequest) {
        userAdminService.batchDelete(request);
        operationLogRecorder.record("删除", TARGET_USER, request.ids().size() + " 个用户", httpRequest);
        return ApiResponse.ok();
    }

    @Operation(summary = "A-M07 重置密码为默认密码")
    @RequirePermission("user:edit")
    @PostMapping("/{id}/reset-password")
    public ApiResponse<ResetPasswordVO> resetPassword(@PathVariable Long id, HttpServletRequest httpRequest) {
        AdminUser user = adminUserService.getActiveById(id);
        String targetName = user == null ? "#" + id : user.getUsername();
        ResetPasswordVO result = userAdminService.resetPassword(id);
        operationLogRecorder.record("修改", TARGET_USER, targetName + "（重置密码）", httpRequest);
        return ApiResponse.ok(result);
    }
}
