package com.yunshu.zhixue.modules.student.mapper;

import lombok.Data;

/**
 * 学员 AI 面试次数聚合行。
 */
@Data
public class InterviewCountRow {
    private Long studentId;
    private Long interviewCount;
}
