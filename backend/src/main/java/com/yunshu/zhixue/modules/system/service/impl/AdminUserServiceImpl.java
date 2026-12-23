package com.yunshu.zhixue.modules.system.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.yunshu.zhixue.modules.system.entity.AdminUser;
import com.yunshu.zhixue.modules.system.mapper.AdminUserMapper;
import com.yunshu.zhixue.modules.system.service.AdminUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminUserServiceImpl implements AdminUserService {

    private final AdminUserMapper adminUserMapper;

    @Override
    public AdminUser findByAccount(String account) {
        AdminUser user = selectFirst(new LambdaQueryWrapper<AdminUser>()
                .eq(AdminUser::getUsername, account));
        if (user != null) {
            return user;
        }
        return selectFirst(new LambdaQueryWrapper<AdminUser>()
                .eq(AdminUser::getMobile, account));
    }

    @Override
    public AdminUser getActiveById(Long id) {
        return adminUserMapper.selectById(id);
    }

    @Override
    public void updateLastLoginAt(Long id, LocalDateTime time) {
        adminUserMapper.update(null, new LambdaUpdateWrapper<AdminUser>()
                .eq(AdminUser::getId, id)
                .set(AdminUser::getLastLoginAt, time));
    }

    @Override
    public void updatePasswordHash(Long id, String passwordHash) {
        adminUserMapper.update(null, new LambdaUpdateWrapper<AdminUser>()
                .eq(AdminUser::getId, id)
                .set(AdminUser::getPasswordHash, passwordHash));
    }

    private AdminUser selectFirst(LambdaQueryWrapper<AdminUser> wrapper) {
        List<AdminUser> list = adminUserMapper.selectList(wrapper.last("LIMIT 1"));
        return list.isEmpty() ? null : list.get(0);
    }
}
