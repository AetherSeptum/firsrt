package com.yunshu.zhixue.modules.system.service;

import org.springframework.web.multipart.MultipartFile;

/**
 * 图片上传服务（A-F01）：JPG/PNG 软校验（类型魔数 + ≤5MB + 宽高 ≤1024×1024）后写入 MinIO。
 */
public interface ImageUploadService {

    /** @return 直链 /files/{bucket}/{yyyy/MM/dd}/{uuid}.{ext} */
    String uploadImage(MultipartFile file);
}
