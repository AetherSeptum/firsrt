package com.yunshu.zhixue.modules.student.dto;

/**
 * A-U08 学员列表导出行（10 列固定）。
 */
public record StudentExportRow(
        String nickname,
        String mobile,
        String email,
        String createdAt,
        String lastLoginAt,
        long studyDays,
        long practiceCount,
        int accuracyRate,
        long interviewCount,
        Integer status
) {
}
