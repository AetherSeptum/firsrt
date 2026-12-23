package com.yunshu.zhixue.modules.system.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;

/**
 * A-L05 保存角色权限入参：{@code { permissionIds: [...] }}，传叶子权限 id 数组（全量覆盖）。
 */
public record PermissionSaveRequest(
        @NotNull(message = "权限列表不能为空")
        List<Long> permissionIds
) {
}
