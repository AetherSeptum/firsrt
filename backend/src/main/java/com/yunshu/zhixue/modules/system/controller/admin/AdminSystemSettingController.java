package com.yunshu.zhixue.modules.system.controller.admin;

import com.yunshu.zhixue.common.response.ApiResponse;
import com.yunshu.zhixue.modules.system.dto.SiteSettingsUpdateRequest;
import com.yunshu.zhixue.modules.system.dto.SiteSettingsVO;
import com.yunshu.zhixue.modules.system.service.SystemSettingService;
import com.yunshu.zhixue.security.RequirePermission;
import com.yunshu.zhixue.support.OperationLogRecorder;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 管理端系统设置接口（A-T01 ~ A-T03），前缀 /api/admin/v1/settings。
 * GET 登录即可（后台框架渲染需读）；PUT / reset 需 system:setting。
 */
@Tag(name = "管理端-系统设置")
@RestController
@RequestMapping("/api/admin/v1/settings")
@RequiredArgsConstructor
public class AdminSystemSettingController {

    private static final String TARGET_SETTING = "系统设置";

    private final SystemSettingService systemSettingService;
    private final OperationLogRecorder operationLogRecorder;

    @Operation(summary = "A-T01 读取系统设置（登录即可）")
    @GetMapping
    public ApiResponse<SiteSettingsVO> get() {
        return ApiResponse.ok(systemSettingService.getSettings());
    }

    @Operation(summary = "A-T02 保存系统设置")
    @RequirePermission("system:setting")
    @PutMapping
    public ApiResponse<SiteSettingsVO> update(@Valid @RequestBody SiteSettingsUpdateRequest request,
                                              HttpServletRequest httpRequest) {
        SiteSettingsVO result = systemSettingService.updateSettings(request);
        operationLogRecorder.record("修改", TARGET_SETTING, "基本信息", httpRequest);
        return ApiResponse.ok(result);
    }

    @Operation(summary = "A-T03 恢复默认设置")
    @RequirePermission("system:setting")
    @PostMapping("/reset")
    public ApiResponse<SiteSettingsVO> reset(HttpServletRequest httpRequest) {
        SiteSettingsVO result = systemSettingService.resetSettings();
        operationLogRecorder.record("修改", TARGET_SETTING, "恢复默认设置", httpRequest);
        return ApiResponse.ok(result);
    }
}
