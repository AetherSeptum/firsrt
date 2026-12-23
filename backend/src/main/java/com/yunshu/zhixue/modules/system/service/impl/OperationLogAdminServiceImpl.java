package com.yunshu.zhixue.modules.system.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yunshu.zhixue.common.exception.BizException;
import com.yunshu.zhixue.common.exception.ErrorCode;
import com.yunshu.zhixue.common.exception.FieldErrorItem;
import com.yunshu.zhixue.common.response.PageResult;
import com.yunshu.zhixue.common.util.DateTimeUtil;
import com.yunshu.zhixue.modules.system.dto.OperationLogVO;
import com.yunshu.zhixue.modules.system.entity.OperationLog;
import com.yunshu.zhixue.modules.system.mapper.OperationLogMapper;
import com.yunshu.zhixue.modules.system.service.OperationLogAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OperationLogAdminServiceImpl implements OperationLogAdminService {

    private static final int DEFAULT_PAGE_SIZE = 10;
    private static final int MAX_PAGE_SIZE = 100;

    private final OperationLogMapper operationLogMapper;

    @Override
    public PageResult<OperationLogVO> list(String keyword, String operationType, String startDate, String endDate,
                                           int page, int pageSize) {
        int safePage = page < 1 ? 1 : page;
        int safeSize = pageSize < 1 ? DEFAULT_PAGE_SIZE : Math.min(pageSize, MAX_PAGE_SIZE);

        LambdaQueryWrapper<OperationLog> wrapper = buildWrapper(keyword, operationType, startDate, endDate);
        wrapper.orderByDesc(OperationLog::getCreatedAt).orderByDesc(OperationLog::getId);
        Page<OperationLog> result = operationLogMapper.selectPage(new Page<>(safePage, safeSize), wrapper);
        List<OperationLogVO> list = result.getRecords().stream().map(this::toVO).toList();
        return PageResult.of(list, result.getTotal(), safePage, safeSize);
    }

    @Override
    public OperationLogVO detail(Long id) {
        OperationLog log = operationLogMapper.selectById(id);
        if (log == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "日志不存在");
        }
        return toVO(log);
    }

    @Override
    public byte[] exportCsv(String keyword, String operationType, String startDate, String endDate) {
        LambdaQueryWrapper<OperationLog> wrapper = buildWrapper(keyword, operationType, startDate, endDate);
        wrapper.orderByDesc(OperationLog::getCreatedAt).orderByDesc(OperationLog::getId);
        List<OperationLog> logs = operationLogMapper.selectList(wrapper);

        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF');
        sb.append("日志ID,操作人,操作类型,对象类型,对象名称,IP,操作时间\r\n");
        for (OperationLog log : logs) {
            sb.append(csvCell(log.getId() == null ? "" : String.valueOf(log.getId()))).append(',');
            sb.append(csvCell(log.getUsername())).append(',');
            sb.append(csvCell(log.getAction())).append(',');
            sb.append(csvCell(log.getTargetType())).append(',');
            sb.append(csvCell(log.getTargetName())).append(',');
            sb.append(csvCell(log.getIp())).append(',');
            sb.append(csvCell(DateTimeUtil.formatShanghai(log.getCreatedAt()))).append("\r\n");
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void clearAndTrace(Long userId, String username, String ip) {
        operationLogMapper.deleteAll();
        // 清空动作留痕（X7）：清空后列表恰余这一条记录
        OperationLog trace = new OperationLog();
        trace.setUserId(userId);
        trace.setUsername(username);
        trace.setAction("删除");
        trace.setTargetType("操作日志");
        trace.setTargetName("全部日志");
        trace.setIp(ip == null ? "" : ip);
        trace.setCreatedAt(DateTimeUtil.nowUtc());
        operationLogMapper.insert(trace);
    }

    private LambdaQueryWrapper<OperationLog> buildWrapper(String keyword, String operationType,
                                                         String startDate, String endDate) {
        LambdaQueryWrapper<OperationLog> wrapper = new LambdaQueryWrapper<>();

        String kw = StringUtils.hasText(keyword) ? keyword.trim() : null;
        if (kw != null) {
            wrapper.and(w -> w.like(OperationLog::getUsername, kw)
                    .or().like(OperationLog::getAction, kw)
                    .or().like(OperationLog::getTargetType, kw)
                    .or().like(OperationLog::getTargetName, kw));
        }

        if (StringUtils.hasText(operationType) && !"全部".equals(operationType.trim())) {
            switch (operationType.trim()) {
                case "登录" -> wrapper.eq(OperationLog::getAction, "登录");
                case "新增|创建|上传" -> wrapper.eq(OperationLog::getAction, "新增");
                case "修改|更新|编辑" -> wrapper.eq(OperationLog::getAction, "修改");
                case "删除" -> wrapper.eq(OperationLog::getAction, "删除");
                case "禁用|启用" -> wrapper.eq(OperationLog::getAction, "禁用启用");
                case "其他" -> wrapper.in(OperationLog::getAction, List.of("登出", "导出", "其他"));
                default -> throw new BizException(ErrorCode.PARAM_INVALID,
                        ErrorCode.PARAM_INVALID.getDefaultMessage(),
                        List.of(new FieldErrorItem("operationType", "操作类型取值不合法")));
            }
        }

        LocalDate start = parseDate(startDate, "startDate");
        LocalDate end = parseDate(endDate, "endDate");
        if (start != null && end != null && start.isAfter(end)) {
            throw new BizException(ErrorCode.PARAM_INVALID, ErrorCode.PARAM_INVALID.getDefaultMessage(),
                    List.of(new FieldErrorItem("endDate", "结束日期不能早于开始日期")));
        }
        // 日期口径为 Asia/Shanghai 自然日，换算为 UTC 边界：start 00:00(+08) ~ end 次日 00:00(+08)
        if (start != null) {
            LocalDateTime startUtc = start.atStartOfDay().minusHours(8);
            wrapper.ge(OperationLog::getCreatedAt, startUtc);
        }
        if (end != null) {
            LocalDateTime endExclusiveUtc = end.plusDays(1).atStartOfDay().minusHours(8);
            wrapper.lt(OperationLog::getCreatedAt, endExclusiveUtc);
        }
        return wrapper;
    }

    private LocalDate parseDate(String value, String field) {
        if (!StringUtils.hasText(value)) {
            return null;
        }
        try {
            return LocalDate.parse(value.trim());
        } catch (DateTimeParseException e) {
            throw new BizException(ErrorCode.PARAM_INVALID, ErrorCode.PARAM_INVALID.getDefaultMessage(),
                    List.of(new FieldErrorItem(field, "日期格式应为 yyyy-MM-dd")));
        }
    }

    private OperationLogVO toVO(OperationLog log) {
        return new OperationLogVO(
                log.getId(),
                log.getUsername(),
                log.getAction(),
                log.getTargetType(),
                log.getTargetName(),
                log.getIp(),
                DateTimeUtil.formatShanghai(log.getCreatedAt())
        );
    }

    private String csvCell(String value) {
        if (value == null) {
            return "";
        }
        String escaped = value.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }
}
