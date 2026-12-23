package com.yunshu.zhixue.modules.system.service;

import com.yunshu.zhixue.common.response.PageResult;
import com.yunshu.zhixue.modules.system.dto.ResetPasswordVO;
import com.yunshu.zhixue.modules.system.dto.RoleOptionVO;
import com.yunshu.zhixue.modules.system.dto.UserBatchRequest;
import com.yunshu.zhixue.modules.system.dto.UserBatchStatusRequest;
import com.yunshu.zhixue.modules.system.dto.UserCreateRequest;
import com.yunshu.zhixue.modules.system.dto.UserDetailVO;
import com.yunshu.zhixue.modules.system.dto.UserListItemVO;
import com.yunshu.zhixue.modules.system.dto.UserUpdateRequest;

import java.util.List;

/**
 * 后台用户管理服务（04 §5.9，A-M01 ~ A-M09）。
 */
public interface UserAdminService {

    PageResult<UserListItemVO> list(String keyword, Long roleId, Integer status, int page, int pageSize);

    UserDetailVO detail(Long id);

    List<RoleOptionVO> roleOptions();

    void create(UserCreateRequest request);

    void update(Long id, UserUpdateRequest request);

    void batchStatus(UserBatchStatusRequest request);

    void delete(Long id);

    void batchDelete(UserBatchRequest request);

    ResetPasswordVO resetPassword(Long id);
}
