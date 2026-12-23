package com.yunshu.zhixue.modules.student.dto;

import java.math.BigDecimal;

/**
 * A-U07 学员 AI 面试记录项。
 */
public record StudentInterviewVO(
        Long id,
        String completedAt,
        String subjectName,
        Integer difficulty,
        Integer questionCount,
        BigDecimal overallScore
) {
}
