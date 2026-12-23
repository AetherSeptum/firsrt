package com.yunshu.zhixue.modules.system.controller.admin;

import com.yunshu.zhixue.common.response.ApiResponse;
import com.yunshu.zhixue.common.response.PageResult;
import com.yunshu.zhixue.common.util.DateTimeUtil;
import com.yunshu.zhixue.common.util.IpUtil;
import com.yunshu.zhixue.modules.system.dto.OperationLogVO;
import com.yunshu.zhixue.modules.system.service.OperationLogAdminService;
import com.yunshu.zhixue.security.LoginUser;
import com.yunshu.zhixue.security.RequirePermission;
import com.yunshu.zhixue.security.SecurityUtils;
import com.yunshu.zhixue.support.OperationLogRecorder;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;

/**
 * 管理端操作日志接口（A-G01 ~ A-G04），权限 system:log_view。
 */
@Tag(name = "管理端-操作日志")
@RestController
@RequestMapping("/api/admin/v1/logs")
@RequiredArgsConstructor
public class AdminOperationLogController {

    private static final String TARGET_LOG = "操作日志";

    private final OperationLogAdminService operationLogAdminService;
    private final OperationLogRecorder operationLogRecorder;

    @Operation(summary = "A-G01 操作日志列表")
    @RequirePermission("system:log_view")
    @GetMapping
    public ApiResponse<PageResult<OperationLogVO>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String operationType,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        return ApiResponse.ok(operationLogAdminService.list(keyword, operationType, startDate, endDate, page, pageSize));
    }

    @Operation(summary = "A-G02 操作日志详情")
    @RequirePermission("system:log_view")
    @GetMapping("/{id}")
    public ApiResponse<OperationLogVO> detail(@PathVariable Long id) {
        return ApiResponse.ok(operationLogAdminService.detail(id));
    }

    @Operation(summary = "A-G03 导出操作日志 CSV（带 BOM）")
    @RequirePermission("system:log_view")
    @GetMapping("/export")
    public ResponseEntity<byte[]> export(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String operationType,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            HttpServletRequest httpRequest) {
        byte[] bytes = operationLogAdminService.exportCsv(keyword, operationType, startDate, endDate);
        operationLogRecorder.record("导出", TARGET_LOG, "全部日志", httpRequest);

        String fileName = "操作日志_" + DateTimeUtil.shanghaiTimestamp() + ".csv";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(new MediaType("text", "csv", StandardCharsets.UTF_8));
        headers.setContentDisposition(ContentDisposition.attachment()
                .filename(fileName, StandardCharsets.UTF_8).build());
        return ResponseEntity.ok().headers(headers).body(bytes);
    }

    @Operation(summary = "A-G04 清空操作日志（物理删除并留痕一条）")
    @RequirePermission("system:log_view")
    @DeleteMapping
    public ApiResponse<Void> clear(HttpServletRequest httpRequest) {
        LoginUser user = SecurityUtils.currentUser();
        operationLogAdminService.clearAndTrace(user.id(), user.account(), IpUtil.getClientIp(httpRequest));
        return ApiResponse.ok();
    }
}
