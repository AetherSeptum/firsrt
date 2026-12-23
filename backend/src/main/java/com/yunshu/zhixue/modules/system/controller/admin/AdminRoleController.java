package com.yunshu.zhixue.modules.system.controller.admin;

import com.yunshu.zhixue.common.response.ApiResponse;
import com.yunshu.zhixue.modules.system.dto.PermissionSaveRequest;
import com.yunshu.zhixue.modules.system.dto.PermissionTreeGroupVO;
import com.yunshu.zhixue.modules.system.dto.RoleCreateRequest;
import com.yunshu.zhixue.modules.system.dto.RoleListVO;
import com.yunshu.zhixue.modules.system.entity.Role;
import com.yunshu.zhixue.modules.system.service.RoleAdminService;
import com.yunshu.zhixue.modules.system.service.RoleService;
import com.yunshu.zhixue.security.RequireSuperAdmin;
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
 * 管理端角色权限接口（A-L01 ~ A-L05），仅超级管理员（D4-5）。
 */
@Tag(name = "管理端-角色权限")
@RestController
@RequestMapping("/api/admin/v1")
@RequiredArgsConstructor
public class AdminRoleController {

    private final RoleAdminService roleAdminService;
    private final RoleService roleService;
    private final OperationLogRecorder operationLogRecorder;

    @Operation(summary = "A-L01 角色卡片列表")
    @RequireSuperAdmin
    @GetMapping("/roles")
    public ApiResponse<List<RoleListVO>> listRoles() {
        return ApiResponse.ok(roleAdminService.listRoles());
    }

    @Operation(summary = "A-L02 新增角色")
    @RequireSuperAdmin
    @PostMapping("/roles")
    public ApiResponse<Void> createRole(@Valid @RequestBody RoleCreateRequest request,
                                        HttpServletRequest httpRequest) {
        roleAdminService.createRole(request);
        operationLogRecorder.record("新增", "角色", request.name().trim(), httpRequest);
        return ApiResponse.ok();
    }

    @Operation(summary = "A-L03 删除角色")
    @RequireSuperAdmin
    @DeleteMapping("/roles/{id}")
    public ApiResponse<Void> deleteRole(@PathVariable Long id, HttpServletRequest httpRequest) {
        Role role = roleService.getActiveById(id);
        String targetName = role == null ? "#" + id : role.getName();
        roleAdminService.deleteRole(id);
        operationLogRecorder.record("删除", "角色", targetName, httpRequest);
        return ApiResponse.ok();
    }

    @Operation(summary = "A-L04 权限树（9 组 33 项）")
    @RequireSuperAdmin
    @GetMapping("/permissions/tree")
    public ApiResponse<List<PermissionTreeGroupVO>> permissionTree(
            @RequestParam(required = false) Long roleId) {
        return ApiResponse.ok(roleAdminService.permissionTree(roleId));
    }

    @Operation(summary = "A-L05 保存角色权限（全量覆盖）")
    @RequireSuperAdmin
    @PutMapping("/roles/{id}/permissions")
    public ApiResponse<Void> savePermissions(@PathVariable Long id,
                                             @Valid @RequestBody PermissionSaveRequest request,
                                             HttpServletRequest httpRequest) {
        Role role = roleService.getActiveById(id);
        String targetName = role == null ? "#" + id : role.getName();
        roleAdminService.savePermissions(id, request);
        operationLogRecorder.record("修改", "权限", targetName, httpRequest);
        return ApiResponse.ok();
    }
}
