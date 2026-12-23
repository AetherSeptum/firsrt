package com.yunshu.zhixue.modules.student.dto;

/**
 * A-U01 学员列表项。
 */
public record StudentListItemVO(
        Long id,
        String nickname,
        String avatar,
        String mobile,
        String createdAt,
        String lastLoginAt,
        Integer status,
        long studyDays,
        long practiceCount,
        long interviewCount
) {
}
