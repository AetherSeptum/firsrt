package com.yunshu.zhixue.modules.student.controller.admin;

import com.alibaba.excel.EasyExcel;
import com.yunshu.zhixue.common.exception.BizException;
import com.yunshu.zhixue.common.exception.ErrorCode;
import com.yunshu.zhixue.common.response.ApiResponse;
import com.yunshu.zhixue.common.response.PageResult;
import com.yunshu.zhixue.common.util.DateTimeUtil;
import com.yunshu.zhixue.modules.student.dto.StudentBatchRequest;
import com.yunshu.zhixue.modules.student.dto.StudentBatchStatusRequest;
import com.yunshu.zhixue.modules.student.dto.StudentDetailVO;
import com.yunshu.zhixue.modules.student.dto.StudentExportRow;
import com.yunshu.zhixue.modules.student.dto.StudentInterviewVO;
import com.yunshu.zhixue.modules.student.dto.StudentListItemVO;
import com.yunshu.zhixue.modules.student.dto.StudentStatusRequest;
import com.yunshu.zhixue.modules.student.service.StudentAdminService;
import com.yunshu.zhixue.security.RequirePermission;
import com.yunshu.zhixue.support.OperationLogRecorder;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * 管理端学员管理接口（A-U01 ~ A-U08），前缀 /api/admin/v1/students。
 */
@Tag(name = "管理端-学员管理")
@RestController
@RequestMapping("/api/admin/v1/students")
@RequiredArgsConstructor
public class StudentAdminController {

    private static final String TARGET_STUDENT = "学员";
    private static final String XLSX_CONTENT_TYPE =
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    private final StudentAdminService studentAdminService;
    private final OperationLogRecorder operationLogRecorder;

    @Operation(summary = "A-U01 学员列表")
    @RequirePermission("student:view")
    @GetMapping
    public ApiResponse<PageResult<StudentListItemVO>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        return ApiResponse.ok(studentAdminService.list(keyword, status, page, pageSize));
    }

    @Operation(summary = "A-U08 导出学员列表（Excel .xlsx）")
    @RequirePermission("student:view")
    @GetMapping("/export")
    public ResponseEntity<byte[]> export(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            HttpServletRequest httpRequest) {
        List<StudentExportRow> rows = studentAdminService.exportRows(keyword, status);

        List<List<String>> head = List.of(
                List.of("学员昵称"), List.of("手机号"), List.of("邮箱"), List.of("注册时间"),
                List.of("最后登录"), List.of("学习天数"), List.of("刷题总数"), List.of("正确率"),
                List.of("面试次数"), List.of("状态"));
        List<List<Object>> data = new ArrayList<>(rows.size());
        for (StudentExportRow r : rows) {
            List<Object> line = new ArrayList<>(10);
            line.add(r.nickname());
            line.add(r.mobile());
            line.add(r.email() == null ? "" : r.email());
            line.add(r.createdAt() == null ? "" : r.createdAt());
            line.add(r.lastLoginAt() == null ? "" : r.lastLoginAt());
            line.add(r.studyDays());
            line.add(r.practiceCount());
            line.add(r.accuracyRate() + "%");
            line.add(r.interviewCount());
            line.add(Integer.valueOf(1).equals(r.status()) ? "已启用" : "已禁用");
            data.add(line);
        }

        byte[] bytes;
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            EasyExcel.write(out).head(head).sheet("学员列表").doWrite(data);
            bytes = out.toByteArray();
        } catch (IOException e) {
            throw new BizException(ErrorCode.INTERNAL_ERROR, "导出失败");
        }

        operationLogRecorder.record("导出", TARGET_STUDENT, "全部学员", httpRequest);

        String fileName = "学员列表_" + DateTimeUtil.shanghaiTimestamp() + ".xlsx";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(XLSX_CONTENT_TYPE));
        headers.setContentDisposition(ContentDisposition.attachment()
                .filename(fileName, StandardCharsets.UTF_8).build());
        return ResponseEntity.ok().headers(headers).body(bytes);
    }

    @Operation(summary = "A-U06 学员详情 + 学习统计")
    @RequirePermission("student:view")
    @GetMapping("/{id}/detail")
    public ApiResponse<StudentDetailVO> detail(@PathVariable Long id) {
        return ApiResponse.ok(studentAdminService.detail(id));
    }

    @Operation(summary = "A-U07 学员 AI 面试记录")
    @RequirePermission("student:view")
    @GetMapping("/{id}/interviews")
    public ApiResponse<PageResult<StudentInterviewVO>> interviews(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "5") int pageSize) {
        return ApiResponse.ok(studentAdminService.interviews(id, page, pageSize));
    }

    @Operation(summary = "A-U02 启用/禁用学员")
    @RequirePermission("student:edit")
    @PutMapping("/{id}/status")
    public ApiResponse<Void> updateStatus(@PathVariable Long id,
                                          @Valid @RequestBody StudentStatusRequest request,
                                          HttpServletRequest httpRequest) {
        studentAdminService.updateStatus(id, request.status());
        operationLogRecorder.record("禁用启用", TARGET_STUDENT, "#" + id, httpRequest);
        return ApiResponse.ok();
    }

    @Operation(summary = "A-U03 批量启用/禁用学员")
    @RequirePermission("student:edit")
    @PutMapping("/batch-status")
    public ApiResponse<Void> batchStatus(@Valid @RequestBody StudentBatchStatusRequest request,
                                         HttpServletRequest httpRequest) {
        studentAdminService.batchStatus(request.ids(), request.status());
        operationLogRecorder.record("禁用启用", TARGET_STUDENT, request.ids().size() + " 个学员", httpRequest);
        return ApiResponse.ok();
    }

    @Operation(summary = "A-U04 删除学员（逻辑删除）")
    @RequirePermission("student:delete")
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id, HttpServletRequest httpRequest) {
        studentAdminService.delete(id);
        operationLogRecorder.record("删除", TARGET_STUDENT, "#" + id, httpRequest);
        return ApiResponse.ok();
    }

    @Operation(summary = "A-U05 批量删除学员（逻辑删除）")
    @RequirePermission("student:delete")
    @DeleteMapping("/batch")
    public ApiResponse<Void> batchDelete(@Valid @RequestBody StudentBatchRequest request,
                                         HttpServletRequest httpRequest) {
        studentAdminService.batchDelete(request.ids());
        operationLogRecorder.record("删除", TARGET_STUDENT, request.ids().size() + " 个学员", httpRequest);
        return ApiResponse.ok();
    }
}
