package com.yunshu.zhixue.modules.system.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * A-L02 新增角色入参：{@code { name, code, description? }}。
 */
public record RoleCreateRequest(
        @NotBlank(message = "角色名称不能为空")
        @Size(max = 50, message = "角色名称长度不能超过 50 个字符")
        String name,

        @NotBlank(message = "角色编码不能为空")
        @Size(max = 50, message = "角色编码长度不能超过 50 个字符")
        String code,

        @Size(max = 255, message = "角色描述长度不能超过 255 个字符")
        String description
) {
}
