package com.yunshu.zhixue.modules.student.dto;

/**
 * A-U06 学员详情 + 学习统计。
 */
public record StudentDetailVO(
        Long id,
        String nickname,
        String avatar,
        String mobile,
        String email,
        Integer gender,
        String createdAt,
        String lastLoginAt,
        Integer status,
        long studyDays,
        long courseCount,
        long practiceCount,
        int accuracyRate,
        long interviewCount
) {
}
