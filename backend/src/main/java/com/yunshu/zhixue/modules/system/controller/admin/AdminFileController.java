package com.yunshu.zhixue.modules.system.controller.admin;

import com.yunshu.zhixue.common.response.ApiResponse;
import com.yunshu.zhixue.modules.system.dto.FileUploadVO;
import com.yunshu.zhixue.modules.system.service.ImageUploadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * 管理端文件接口（A-F01）：上传图片（Logo / 默认头像），登录即可、无独立权限码。
 */
@Tag(name = "管理端-文件")
@RestController
@RequestMapping("/api/admin/v1/files")
@RequiredArgsConstructor
public class AdminFileController {

    private final ImageUploadService imageUploadService;

    @Operation(summary = "A-F01 上传图片（JPG/PNG，≤5MB，宽高 ≤1024×1024）")
    @PostMapping(value = "/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<FileUploadVO> uploadImage(@RequestParam("file") MultipartFile file) {
        return ApiResponse.ok(new FileUploadVO(imageUploadService.uploadImage(file)));
    }
}
