package com.yunshu.zhixue.modules.system.dto;

/**
 * 操作日志列表/详情项（A-G01 / A-G02）。
 */
public record OperationLogVO(
        Long id,
        String username,
        String action,
        String targetType,
        String targetName,
        String ip,
        String createdAt
) {
}
