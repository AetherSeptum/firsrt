package com.yunshu.zhixue.modules.student.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yunshu.zhixue.modules.student.entity.Student;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 学员数据访问：基础 CRUD 走 MyBatis-Plus，统计与联表查询见 resources/mapper/student/StudentMapper.xml。
 */
@Mapper
public interface StudentMapper extends BaseMapper<Student> {

    List<PracticeStatRow> selectPracticeStats(@Param("ids") List<Long> ids);

    List<InterviewCountRow> selectInterviewCounts(@Param("ids") List<Long> ids);

    Long countCourseCompletion(@Param("studentId") Long studentId);

    Page<StudentInterviewRow> selectInterviewPage(Page<StudentInterviewRow> page, @Param("studentId") Long studentId);
}
