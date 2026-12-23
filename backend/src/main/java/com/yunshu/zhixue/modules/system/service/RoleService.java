package com.yunshu.zhixue.modules.system.service;

import com.yunshu.zhixue.modules.system.entity.Role;

/**
 * 角色服务（system 模块对外接口）。
 */
public interface RoleService {

    Role getActiveById(Long id);

    Role getByCode(String code);
}
