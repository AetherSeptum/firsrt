package com.yunshu.zhixue.modules.system.service;

import com.yunshu.zhixue.modules.system.dto.SiteSettingsUpdateRequest;
import com.yunshu.zhixue.modules.system.dto.SiteSettingsVO;

/**
 * 系统设置服务（A-T01 ~ A-T03）：system_setting 4 个配置键读写与重置。
 */
public interface SystemSettingService {

    SiteSettingsVO getSettings();

    SiteSettingsVO updateSettings(SiteSettingsUpdateRequest request);

    SiteSettingsVO resetSettings();
}
