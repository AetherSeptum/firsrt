package com.yunshu.zhixue.modules.student.service;

import com.yunshu.zhixue.common.response.PageResult;
import com.yunshu.zhixue.modules.student.dto.StudentDetailVO;
import com.yunshu.zhixue.modules.student.dto.StudentExportRow;
import com.yunshu.zhixue.modules.student.dto.StudentInterviewVO;
import com.yunshu.zhixue.modules.student.dto.StudentListItemVO;

import java.util.List;

/**
 * 学员管理服务（管理端，04 §5.8，A-U01 ~ A-U08）。
 */
public interface StudentAdminService {

    PageResult<StudentListItemVO> list(String keyword, Integer status, int page, int pageSize);

    StudentDetailVO detail(Long id);

    PageResult<StudentInterviewVO> interviews(Long id, int page, int pageSize);

    void updateStatus(Long id, Integer status);

    void batchStatus(List<Long> ids, Integer status);

    void delete(Long id);

    void batchDelete(List<Long> ids);

    /** 导出用：按筛选条件返回全部匹配学员（不分页，含正确率等导出列） */
    List<StudentExportRow> exportRows(String keyword, Integer status);
}
