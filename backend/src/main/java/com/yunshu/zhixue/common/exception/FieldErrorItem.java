package com.yunshu.zhixue.common.exception;

/**
 * 参数校验失败明细（04 文档 §2.3）：{@code {field, reason}}。
 */
public record FieldErrorItem(String field, String reason) {
}
