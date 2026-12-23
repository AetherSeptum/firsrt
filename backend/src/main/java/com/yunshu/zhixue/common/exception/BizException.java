package com.yunshu.zhixue.common.exception;

import lombok.Getter;

import java.util.List;

/**
 * 业务异常：携带业务错误码，由全局异常处理器映射为对应 HTTP 状态码与统一响应体。
 */
@Getter
public class BizException extends RuntimeException {

    private final ErrorCode errorCode;
    private final List<FieldErrorItem> fieldErrors;
    private final List<FileErrorItem> fileErrors;

    public BizException(ErrorCode errorCode) {
        this(errorCode, errorCode.getDefaultMessage(), null, null);
    }

    public BizException(ErrorCode errorCode, String message) {
        this(errorCode, message, null, null);
    }

    public BizException(ErrorCode errorCode, String message, List<FieldErrorItem> fieldErrors) {
        this(errorCode, message, fieldErrors, null);
    }

    private BizException(ErrorCode errorCode, String message,
                         List<FieldErrorItem> fieldErrors, List<FileErrorItem> fileErrors) {
        super(message);
        this.errorCode = errorCode;
        this.fieldErrors = fieldErrors;
        this.fileErrors = fileErrors;
    }

    public static BizException fileErrors(String message, List<FileErrorItem> fileErrors) {
        return new BizException(ErrorCode.IMPORT_VALIDATION_FAILED, message, null, fileErrors);
    }
}
