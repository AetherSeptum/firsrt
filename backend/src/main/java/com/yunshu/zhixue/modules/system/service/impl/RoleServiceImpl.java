package com.yunshu.zhixue.modules.system.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.yunshu.zhixue.modules.system.entity.Role;
import com.yunshu.zhixue.modules.system.mapper.RoleMapper;
import com.yunshu.zhixue.modules.system.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RoleServiceImpl implements RoleService {

    private final RoleMapper roleMapper;

    @Override
    public Role getActiveById(Long id) {
        return roleMapper.selectById(id);
    }

    @Override
    public Role getByCode(String code) {
        List<Role> list = roleMapper.selectList(new LambdaQueryWrapper<Role>()
                .eq(Role::getCode, code)
                .last("LIMIT 1"));
        return list.isEmpty() ? null : list.get(0);
    }
}
