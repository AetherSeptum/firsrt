package com.yunshu.zhixue.modules.student.mapper;

import lombok.Data;

/**
 * 学员刷题统计聚合行（A-U01 / A-U06 注 2 口径）。
 */
@Data
public class PracticeStatRow {
    private Long studentId;
    /** 按 Asia/Shanghai 日界去重计数 */
    private Long studyDays;
    private Long practiceCount;
    private Long correctCount;
}
