package com.yunshu.zhixue.modules.student.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * A-U05 批量删除学员入参：{@code { ids }}。
 */
public record StudentBatchRequest(
        @NotEmpty(message = "请选择要删除的学员")
        @Size(max = 100, message = "单次最多操作 100 个学员")
        List<@NotNull(message = "学员 ID 不能为空") @Positive(message = "学员 ID 不合法") Long> ids
) {
}
