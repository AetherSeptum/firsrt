package com.yunshu.zhixue.modules.system.service;

import com.yunshu.zhixue.common.response.PageResult;
import com.yunshu.zhixue.modules.system.dto.OperationLogVO;

import java.util.List;

/**
 * 操作日志查询/管理服务（A-G01 ~ A-G04）。
 */
public interface OperationLogAdminService {

    PageResult<OperationLogVO> list(String keyword, String operationType, String startDate, String endDate,
                                    int page, int pageSize);

    OperationLogVO detail(Long id);

    byte[] exportCsv(String keyword, String operationType, String startDate, String endDate);

    /** 清空全部日志并写入一条留痕记录（X7） */
    void clearAndTrace(Long userId, String username, String ip);
}
