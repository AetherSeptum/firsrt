package com.yunshu.zhixue.modules.system.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * A-T02 保存系统设置入参：{@code { siteName, siteDescription?, logoUrl?, defaultAvatar? }}。
 * 可选三项传空白字符串视为清空（存 NULL）。
 */
public record SiteSettingsUpdateRequest(
        @NotBlank(message = "平台名称不能为空")
        @Size(max = 50, message = "平台名称长度不能超过 50 个字符")
        String siteName,

        @Size(max = 500, message = "平台描述长度不能超过 500 个字符")
        String siteDescription,

        @Size(max = 500, message = "Logo 地址长度不能超过 500 个字符")
        String logoUrl,

        @Size(max = 500, message = "默认头像地址长度不能超过 500 个字符")
        String defaultAvatar
) {
}
