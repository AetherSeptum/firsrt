package com.yunshu.zhixue.modules.student.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * A-U03 批量启用/禁用入参：{@code { ids, status }}（ids 非空、去重、每项 >0、最多 100 个）。
 */
public record StudentBatchStatusRequest(
        @NotEmpty(message = "请选择要操作的学员")
        @Size(max = 100, message = "单次最多操作 100 个学员")
        List<@NotNull(message = "学员 ID 不能为空") @Positive(message = "学员 ID 不合法") Long> ids,

        @NotNull(message = "状态不能为空")
        @Min(value = 0, message = "状态取值不合法")
        @Max(value = 1, message = "状态取值不合法")
        Integer status
) {
}
