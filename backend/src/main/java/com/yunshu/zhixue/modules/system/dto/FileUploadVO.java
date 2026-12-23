package com.yunshu.zhixue.modules.system.dto;

/**
 * A-F01 图片上传响应：{@code { url }}（/files/{bucket}/{yyyy/MM/dd}/{uuid}.{ext}）。
 */
public record FileUploadVO(String url) {
}
