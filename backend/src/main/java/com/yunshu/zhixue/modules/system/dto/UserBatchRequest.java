package com.yunshu.zhixue.modules.system.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * A-M06 批量删除入参：{@code { ids }}。
 */
public record UserBatchRequest(
        @NotEmpty(message = "请选择要删除的用户")
        @Size(max = 100, message = "单次最多操作 100 个用户")
        List<@NotNull(message = "用户 ID 不能为空") @Positive(message = "用户 ID 不合法") Long> ids
) {
}
