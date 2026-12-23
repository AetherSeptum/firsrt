package com.yunshu.zhixue.modules.system.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.yunshu.zhixue.modules.system.dto.SiteSettingsUpdateRequest;
import com.yunshu.zhixue.modules.system.dto.SiteSettingsVO;
import com.yunshu.zhixue.modules.system.entity.SystemSetting;
import com.yunshu.zhixue.modules.system.mapper.SystemSettingMapper;
import com.yunshu.zhixue.modules.system.service.SystemSettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * 系统设置实现（A-T01 ~ A-T03；X8 / Y4）：
 * 仅 4 个配置键（site_name / site_description / logo_url / default_avatar）；空白字符串统一存 NULL。
 */
@Service
@RequiredArgsConstructor
public class SystemSettingServiceImpl implements SystemSettingService {

    private static final String KEY_SITE_NAME = "site_name";
    private static final String KEY_SITE_DESCRIPTION = "site_description";
    private static final String KEY_LOGO_URL = "logo_url";
    private static final String KEY_DEFAULT_AVATAR = "default_avatar";
    private static final String DEFAULT_SITE_NAME = "云枢智学";

    private final SystemSettingMapper systemSettingMapper;

    @Override
    public SiteSettingsVO getSettings() {
        return new SiteSettingsVO(
                siteNameValue(),
                nullableValue(KEY_SITE_DESCRIPTION),
                nullableValue(KEY_LOGO_URL),
                nullableValue(KEY_DEFAULT_AVATAR)
        );
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public SiteSettingsVO updateSettings(SiteSettingsUpdateRequest request) {
        upsert(KEY_SITE_NAME, request.siteName().trim(), "站点名称（为空时前端兜底「云枢智学」）");
        upsert(KEY_SITE_DESCRIPTION, blankToNull(request.siteDescription()), "站点描述");
        upsert(KEY_LOGO_URL, blankToNull(request.logoUrl()), "平台 Logo 图片 URL（MinIO）");
        upsert(KEY_DEFAULT_AVATAR, blankToNull(request.defaultAvatar()), "默认头像图片 URL（MinIO）");
        return getSettings();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public SiteSettingsVO resetSettings() {
        upsert(KEY_SITE_NAME, DEFAULT_SITE_NAME, "站点名称（为空时前端兜底「云枢智学」）");
        upsert(KEY_SITE_DESCRIPTION, null, "站点描述");
        upsert(KEY_LOGO_URL, null, "平台 Logo 图片 URL（MinIO）");
        upsert(KEY_DEFAULT_AVATAR, null, "默认头像图片 URL（MinIO）");
        return getSettings();
    }

    private String siteNameValue() {
        String value = nullableValue(KEY_SITE_NAME);
        return StringUtils.hasText(value) ? value : DEFAULT_SITE_NAME;
    }

    private String nullableValue(String key) {
        SystemSetting setting = selectByKey(key);
        if (setting == null || !StringUtils.hasText(setting.getConfigValue())) {
            return null;
        }
        return setting.getConfigValue();
    }

    private SystemSetting selectByKey(String key) {
        return systemSettingMapper.selectOne(new LambdaQueryWrapper<SystemSetting>()
                .eq(SystemSetting::getConfigKey, key)
                .last("LIMIT 1"));
    }

    private void upsert(String key, String value, String remark) {
        SystemSetting existing = selectByKey(key);
        if (existing == null) {
            SystemSetting setting = new SystemSetting();
            setting.setConfigKey(key);
            setting.setConfigValue(value);
            setting.setRemark(remark);
            systemSettingMapper.insert(setting);
        } else {
            systemSettingMapper.update(null, new LambdaUpdateWrapper<SystemSetting>()
                    .eq(SystemSetting::getId, existing.getId())
                    .set(SystemSetting::getConfigValue, value));
        }
    }

    private String blankToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
