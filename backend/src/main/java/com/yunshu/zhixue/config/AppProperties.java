package com.yunshu.zhixue.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * 应用级配置（app.*）。默认密码用于「重置密码」与内置管理员初始化（04 文档 Q9），明文不入库。
 */
@ConfigurationProperties(prefix = "app")
public record AppProperties(String defaultPassword) {
}
