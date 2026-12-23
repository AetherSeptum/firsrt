package com.yunshu.zhixue.modules.system.service;

import com.yunshu.zhixue.modules.system.entity.AdminUser;

import java.time.LocalDateTime;

/**
 * 后台用户服务（system 模块对外接口）。
 */
public interface AdminUserService {

    /** 按账号查找：先按用户名命中，未命中再按手机号（A-A01 / Q4） */
    AdminUser findByAccount(String account);

    /** 按 id 查找未删除账号 */
    AdminUser getActiveById(Long id);

    void updateLastLoginAt(Long id, LocalDateTime time);

    void updatePasswordHash(Long id, String passwordHash);
}
