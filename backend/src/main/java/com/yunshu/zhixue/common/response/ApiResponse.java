package com.yunshu.zhixue.common.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.yunshu.zhixue.common.exception.FieldErrorItem;
import com.yunshu.zhixue.common.exception.FileErrorItem;
import lombok.Getter;

import java.util.List;

/**
 * 统一响应结构（04 文档 §2.3，D4-1 方案 A）。
 * <p>成功：{@code {code:0, message:"ok", data}}；失败：{@code {code, message, data:null, fieldErrors?, fileErrors?}}。</p>
 */
@Getter
public class ApiResponse<T> {

    private final int code;
    private final String message;
    private final T data;

    @JsonInclude(JsonInclude.Include.NON_NULL)
    private final List<FieldErrorItem> fieldErrors;

    @JsonInclude(JsonInclude.Include.NON_NULL)
    private final List<FileErrorItem> fileErrors;

    private ApiResponse(int code, String message, T data,
                        List<FieldErrorItem> fieldErrors, List<FileErrorItem> fileErrors) {
        this.code = code;
        this.message = message;
        this.data = data;
        this.fieldErrors = fieldErrors;
        this.fileErrors = fileErrors;
    }

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(0, "ok", data, null, null);
    }

    public static ApiResponse<Void> ok() {
        return ok(null);
    }

    public static <T> ApiResponse<T> fail(int code, String message) {
        return new ApiResponse<>(code, message, null, null, null);
    }

    public static <T> ApiResponse<T> fail(int code, String message, List<FieldErrorItem> fieldErrors) {
        return new ApiResponse<>(code, message, null, fieldErrors, null);
    }

    public static <T> ApiResponse<T> failWithFileErrors(int code, String message, List<FileErrorItem> fileErrors) {
        return new ApiResponse<>(code, message, null, null, fileErrors);
    }
}
