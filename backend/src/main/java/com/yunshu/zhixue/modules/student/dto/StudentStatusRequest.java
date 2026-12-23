package com.yunshu.zhixue.modules.student.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * A-U02 启用/禁用学员入参：{@code { status }}（1 启用 / 0 禁用）。
 */
public record StudentStatusRequest(
        @NotNull(message = "状态不能为空")
        @Min(value = 0, message = "状态取值不合法")
        @Max(value = 1, message = "状态取值不合法")
        Integer status
) {
}
