package com.yunshu.zhixue.modules.system.dto;

/**
 * 站点配置（A-T01 ~ A-T03）：site_name 为空时兜底「云枢智学」，其余三项可为 null。
 */
public record SiteSettingsVO(
        String siteName,
        String siteDescription,
        String logoUrl,
        String defaultAvatar
) {
}
