package com.yunshu.zhixue.modules.system.dto;

/**
 * A-M08 最近操作项（该管理员执行过的操作，最近 10 条）。
 */
public record RecentOperationVO(
        Long id,
        String action,
        String targetType,
        String targetName,
        String createdAt
) {
}
