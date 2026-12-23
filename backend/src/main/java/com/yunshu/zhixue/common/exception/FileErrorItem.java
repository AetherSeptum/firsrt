package com.yunshu.zhixue.common.exception;

/**
 * 批量导入行级错误明细（04 文档 §2.3 / 30005）：{@code {row, field, reason}}。
 */
public record FileErrorItem(int row, String field, String reason) {
}
