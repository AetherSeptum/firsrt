package com.yunshu.zhixue.modules.student.mapper;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * A-U07 学员面试记录行（interview_record + subject 名称）。
 */
@Data
public class StudentInterviewRow {
    private Long id;
    private LocalDateTime completedAt;
    private String subjectName;
    private Integer difficulty;
    private Integer questionCount;
    private BigDecimal overallScore;
}
