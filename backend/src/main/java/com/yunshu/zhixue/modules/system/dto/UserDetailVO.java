package com.yunshu.zhixue.modules.system.dto;

import java.util.List;

/**
 * A-M08 用户详情 + 最近操作。
 */
public record UserDetailVO(
        Long id,
        String username,
        String mobile,
        String email,
        Long roleId,
        String roleName,
        String roleCode,
        Integer status,
        Integer isBuiltin,
        String lastLoginAt,
        String createdAt,
        String avatarUrl,
        List<RecentOperationVO> recentOperations
) {
}
