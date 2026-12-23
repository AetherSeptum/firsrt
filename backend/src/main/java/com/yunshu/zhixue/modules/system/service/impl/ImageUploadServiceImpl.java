package com.yunshu.zhixue.modules.system.service.impl;

import com.yunshu.zhixue.common.exception.BizException;
import com.yunshu.zhixue.common.exception.ErrorCode;
import com.yunshu.zhixue.config.MinioProperties;
import com.yunshu.zhixue.modules.system.service.ImageUploadService;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ImageUploadServiceImpl implements ImageUploadService {

    private static final long MAX_SIZE = 5L * 1024 * 1024;
    private static final int MAX_DIMENSION = 1024;
    private static final DateTimeFormatter DAY_PATH = DateTimeFormatter.ofPattern("yyyy/MM/dd");

    private final MinioClient minioClient;
    private final MinioProperties minioProperties;

    @Override
    public String uploadImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BizException(ErrorCode.FILE_INVALID, "请选择要上传的图片");
        }
        if (file.getSize() > MAX_SIZE) {
            throw new BizException(ErrorCode.FILE_INVALID, "图片大小不能超过 5MB");
        }
        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new BizException(ErrorCode.FILE_INVALID, "图片读取失败");
        }
        if (bytes.length > MAX_SIZE) {
            throw new BizException(ErrorCode.FILE_INVALID, "图片大小不能超过 5MB");
        }

        String ext = detectImageExt(bytes);
        if (ext == null) {
            throw new BizException(ErrorCode.FILE_INVALID, "仅支持 JPG / PNG 格式的图片");
        }
        try {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(bytes));
            if (image == null) {
                throw new BizException(ErrorCode.FILE_INVALID, "仅支持 JPG / PNG 格式的图片");
            }
            if (image.getWidth() > MAX_DIMENSION || image.getHeight() > MAX_DIMENSION) {
                throw new BizException(ErrorCode.FILE_INVALID, "图片宽高不能超过 1024×1024");
            }
        } catch (IOException e) {
            throw new BizException(ErrorCode.FILE_INVALID, "仅支持 JPG / PNG 格式的图片");
        }

        String bucket = minioProperties.bucket();
        String dayPath = LocalDate.now(ZoneOffset.ofHours(8)).format(DAY_PATH);
        String objectKey = dayPath + "/" + UUID.randomUUID().toString().replace("-", "") + "." + ext;
        String contentType = "png".equals(ext) ? "image/png" : "image/jpeg";

        try {
            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(bucket)
                    .object(objectKey)
                    .stream(new ByteArrayInputStream(bytes), bytes.length, -1)
                    .contentType(contentType)
                    .build());
        } catch (Exception e) {
            log.error("图片上传 MinIO 失败", e);
            throw new BizException(ErrorCode.INTERNAL_ERROR, "图片上传失败");
        }
        return "/files/" + bucket + "/" + objectKey;
    }

    /** 按文件头魔数判定图片类型：PNG / JPEG，其余返回 null */
    private String detectImageExt(byte[] bytes) {
        if (bytes.length >= 8
                && (bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47
                && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) {
            return "png";
        }
        if (bytes.length >= 3
                && (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        return null;
    }
}
