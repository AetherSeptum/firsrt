package com.yunshu.zhixue.modules.system.service;

import com.yunshu.zhixue.config.AppProperties;
import com.yunshu.zhixue.modules.system.entity.AdminUser;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.regex.Pattern;

/**
 * 内置超级管理员初始化（03 文档 §9-555 / schema.sql 6.6）：
 * 启动时若 admin 的密码哈希不是合法 BCrypt（种子占位符 __UNINITIALIZED__），
 * 用 {@code app.default-password}（环境变量 APP_DEFAULT_PASSWORD）编码后写入；已是合法 BCrypt 则不再改写。
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class BuiltinAdminInitializer implements ApplicationRunner {

    private static final String BUILTIN_USERNAME = "admin";
    private static final Pattern BCRYPT_PATTERN = Pattern.compile("^\\$2[aby]\\$\\d{2}\\$[./A-Za-z0-9]{53}$");

    private final AdminUserService adminUserService;
    private final AppProperties appProperties;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        AdminUser admin = adminUserService.findByAccount(BUILTIN_USERNAME);
        if (admin == null || !Integer.valueOf(1).equals(admin.getIsBuiltin())) {
            log.warn("未找到内置超级管理员 {}，跳过密码初始化", BUILTIN_USERNAME);
            return;
        }
        if (admin.getPasswordHash() != null && BCRYPT_PATTERN.matcher(admin.getPasswordHash()).matches()) {
            return;
        }
        String defaultPassword = appProperties.defaultPassword();
        if (!StringUtils.hasText(defaultPassword)) {
            log.warn("内置超级管理员 {} 尚未初始化，且未配置 app.default-password（APP_DEFAULT_PASSWORD），无法登录", BUILTIN_USERNAME);
            return;
        }
        adminUserService.updatePasswordHash(admin.getId(), passwordEncoder.encode(defaultPassword));
        log.info("已使用 app.default-password 初始化内置超级管理员 {} 的密码哈希", BUILTIN_USERNAME);
    }
}
