package com.yunshu.zhixue.modules.student.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yunshu.zhixue.common.exception.BizException;
import com.yunshu.zhixue.common.exception.ErrorCode;
import com.yunshu.zhixue.common.response.PageResult;
import com.yunshu.zhixue.common.util.DateTimeUtil;
import com.yunshu.zhixue.modules.student.dto.StudentDetailVO;
import com.yunshu.zhixue.modules.student.dto.StudentExportRow;
import com.yunshu.zhixue.modules.student.dto.StudentInterviewVO;
import com.yunshu.zhixue.modules.student.dto.StudentListItemVO;
import com.yunshu.zhixue.modules.student.entity.Student;
import com.yunshu.zhixue.modules.student.mapper.InterviewCountRow;
import com.yunshu.zhixue.modules.student.mapper.PracticeStatRow;
import com.yunshu.zhixue.modules.student.mapper.StudentInterviewRow;
import com.yunshu.zhixue.modules.student.mapper.StudentMapper;
import com.yunshu.zhixue.modules.student.service.StudentAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentAdminServiceImpl implements StudentAdminService {

    private static final int DEFAULT_PAGE_SIZE = 10;
    private static final int DEFAULT_INTERVIEW_PAGE_SIZE = 5;
    private static final int MAX_PAGE_SIZE = 100;

    private final StudentMapper studentMapper;

    @Override
    public PageResult<StudentListItemVO> list(String keyword, Integer status, int page, int pageSize) {
        int safePage = page < 1 ? 1 : page;
        int safeSize = pageSize < 1 ? DEFAULT_PAGE_SIZE : Math.min(pageSize, MAX_PAGE_SIZE);

        Page<Student> result = studentMapper.selectPage(new Page<>(safePage, safeSize), buildListWrapper(keyword, status));
        List<StudentListItemVO> list = toListItems(result.getRecords());
        return PageResult.of(list, result.getTotal(), safePage, safeSize);
    }

    @Override
    public List<StudentExportRow> exportRows(String keyword, Integer status) {
        List<Student> students = studentMapper.selectList(buildListWrapper(keyword, status));
        if (students.isEmpty()) {
            return List.of();
        }
        List<Long> ids = students.stream().map(Student::getId).toList();
        Map<Long, PracticeStatRow> practiceMap = loadPracticeStats(ids);
        Map<Long, Long> interviewMap = loadInterviewCounts(ids);

        List<StudentExportRow> rows = new ArrayList<>(students.size());
        for (Student s : students) {
            PracticeStatRow practice = practiceMap.get(s.getId());
            long practiceCount = practice == null || practice.getPracticeCount() == null ? 0 : practice.getPracticeCount();
            long correctCount = practice == null || practice.getCorrectCount() == null ? 0 : practice.getCorrectCount();
            int accuracyRate = practiceCount == 0 ? 0 : (int) Math.round(correctCount * 100.0 / practiceCount);
            rows.add(new StudentExportRow(
                    s.getNickname(),
                    s.getMobile(),
                    s.getEmail() == null ? "" : s.getEmail(),
                    DateTimeUtil.formatShanghai(s.getCreatedAt()),
                    DateTimeUtil.formatShanghai(s.getLastLoginAt()),
                    practice == null || practice.getStudyDays() == null ? 0 : practice.getStudyDays(),
                    practiceCount,
                    accuracyRate,
                    interviewMap.getOrDefault(s.getId(), 0L),
                    s.getStatus()
            ));
        }
        return rows;
    }

    @Override
    public StudentDetailVO detail(Long id) {
        Student student = requireStudent(id);
        Map<Long, PracticeStatRow> practiceMap = loadPracticeStats(List.of(id));
        PracticeStatRow practice = practiceMap.get(id);
        long studyDays = practice == null || practice.getStudyDays() == null ? 0 : practice.getStudyDays();
        long practiceCount = practice == null || practice.getPracticeCount() == null ? 0 : practice.getPracticeCount();
        long correctCount = practice == null || practice.getCorrectCount() == null ? 0 : practice.getCorrectCount();
        int accuracyRate = practiceCount == 0 ? 0 : (int) Math.round(correctCount * 100.0 / practiceCount);

        Long courseCount = studentMapper.countCourseCompletion(id);
        long interviewCount = loadInterviewCounts(List.of(id)).getOrDefault(id, 0L);

        return new StudentDetailVO(
                student.getId(),
                student.getNickname(),
                student.getAvatar(),
                student.getMobile(),
                student.getEmail(),
                student.getGender(),
                DateTimeUtil.formatShanghai(student.getCreatedAt()),
                DateTimeUtil.formatShanghai(student.getLastLoginAt()),
                student.getStatus(),
                studyDays,
                courseCount == null ? 0 : courseCount,
                practiceCount,
                accuracyRate,
                interviewCount
        );
    }

    @Override
    public PageResult<StudentInterviewVO> interviews(Long id, int page, int pageSize) {
        requireStudent(id);
        int safePage = page < 1 ? 1 : page;
        int safeSize = pageSize < 1 ? DEFAULT_INTERVIEW_PAGE_SIZE : Math.min(pageSize, MAX_PAGE_SIZE);

        Page<StudentInterviewRow> result = studentMapper.selectInterviewPage(new Page<>(safePage, safeSize), id);
        List<StudentInterviewVO> list = result.getRecords().stream()
                .map(r -> new StudentInterviewVO(
                        r.getId(),
                        DateTimeUtil.formatShanghai(r.getCompletedAt()),
                        r.getSubjectName(),
                        r.getDifficulty(),
                        r.getQuestionCount(),
                        r.getOverallScore()))
                .toList();
        return PageResult.of(list, result.getTotal(), safePage, safeSize);
    }

    @Override
    public void updateStatus(Long id, Integer status) {
        requireStudent(id);
        studentMapper.update(null, new LambdaUpdateWrapper<Student>()
                .eq(Student::getId, id)
                .set(Student::getStatus, status));
    }

    @Override
    public void batchStatus(List<Long> ids, Integer status) {
        List<Long> distinct = distinctIds(ids);
        List<Student> students = studentMapper.selectBatchIds(distinct);
        if (students.size() != distinct.size()) {
            throw new BizException(ErrorCode.NOT_FOUND, "部分学员不存在或已被删除");
        }
        studentMapper.update(null, new LambdaUpdateWrapper<Student>()
                .in(Student::getId, distinct)
                .set(Student::getStatus, status));
    }

    @Override
    public void delete(Long id) {
        requireStudent(id);
        studentMapper.deleteById(id);
    }

    @Override
    public void batchDelete(List<Long> ids) {
        List<Long> distinct = distinctIds(ids);
        List<Student> students = studentMapper.selectBatchIds(distinct);
        if (students.size() != distinct.size()) {
            throw new BizException(ErrorCode.NOT_FOUND, "部分学员不存在或已被删除");
        }
        studentMapper.deleteBatchIds(distinct);
    }

    private LambdaQueryWrapper<Student> buildListWrapper(String keyword, Integer status) {
        LambdaQueryWrapper<Student> wrapper = new LambdaQueryWrapper<>();
        String kw = StringUtils.hasText(keyword) ? keyword.trim() : null;
        if (kw != null) {
            wrapper.and(w -> w.like(Student::getNickname, kw).or().like(Student::getMobile, kw));
        }
        if (status != null) {
            wrapper.eq(Student::getStatus, status);
        }
        wrapper.orderByDesc(Student::getCreatedAt).orderByDesc(Student::getId);
        return wrapper;
    }

    private List<StudentListItemVO> toListItems(List<Student> students) {
        if (students.isEmpty()) {
            return List.of();
        }
        List<Long> ids = students.stream().map(Student::getId).toList();
        Map<Long, PracticeStatRow> practiceMap = loadPracticeStats(ids);
        Map<Long, Long> interviewMap = loadInterviewCounts(ids);

        List<StudentListItemVO> list = new ArrayList<>(students.size());
        for (Student s : students) {
            PracticeStatRow practice = practiceMap.get(s.getId());
            list.add(new StudentListItemVO(
                    s.getId(),
                    s.getNickname(),
                    s.getAvatar(),
                    s.getMobile(),
                    DateTimeUtil.formatShanghai(s.getCreatedAt()),
                    DateTimeUtil.formatShanghai(s.getLastLoginAt()),
                    s.getStatus(),
                    practice == null || practice.getStudyDays() == null ? 0 : practice.getStudyDays(),
                    practice == null || practice.getPracticeCount() == null ? 0 : practice.getPracticeCount(),
                    interviewMap.getOrDefault(s.getId(), 0L)
            ));
        }
        return list;
    }

    private Map<Long, PracticeStatRow> loadPracticeStats(List<Long> ids) {
        return studentMapper.selectPracticeStats(ids).stream()
                .collect(Collectors.toMap(PracticeStatRow::getStudentId, Function.identity(), (a, b) -> a));
    }

    private Map<Long, Long> loadInterviewCounts(List<Long> ids) {
        return studentMapper.selectInterviewCounts(ids).stream()
                .collect(Collectors.toMap(InterviewCountRow::getStudentId,
                        row -> row.getInterviewCount() == null ? 0L : row.getInterviewCount(), (a, b) -> a));
    }

    private Student requireStudent(Long id) {
        Student student = studentMapper.selectById(id);
        if (student == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "学员不存在或已被删除");
        }
        return student;
    }

    private List<Long> distinctIds(List<Long> ids) {
        LinkedHashSet<Long> set = new LinkedHashSet<>();
        for (Long id : ids) {
            if (id == null || id <= 0) {
                throw new BizException(ErrorCode.PARAM_INVALID);
            }
            set.add(id);
        }
        return new ArrayList<>(set);
    }
}
