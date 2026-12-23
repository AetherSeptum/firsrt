package com.yunshu.zhixue.modules.system.service;

/**
 * 操作日志服务（system 模块对外接口）。
 */
public interface OperationLogService {

    /**
     * 记录一条操作日志（按需求：管理端全部写操作 + 登录/登出 + 导出）。
     *
     * @param userId     操作人 admin_user.id
     * @param username   用户名快照
     * @param action     登录/登出/新增/修改/删除/禁用启用/导出/其他
     * @param targetType 操作对象类型（中文枚举）
     * @param targetName 操作对象描述
     * @param ip         操作 IP
     */
    void record(Long userId, String username, String action, String targetType, String targetName, String ip);
}
