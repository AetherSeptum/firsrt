package com.yunshu.zhixue.support;

import com.yunshu.zhixue.common.util.IpUtil;
import com.yunshu.zhixue.modules.system.service.OperationLogService;
import com.yunshu.zhixue.security.LoginUser;
import com.yunshu.zhixue.security.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * 管理端写操作埋点辅助（04 文档 5.11 埋点范围）：读取当前管理员与客户端 IP 后写入 operation_log。
 */
@Component
@RequiredArgsConstructor
public class OperationLogRecorder {

    private final OperationLogService operationLogService;

    public void record(String action, String targetType, String targetName, HttpServletRequest request) {
        LoginUser user = SecurityUtils.currentUser();
        operationLogService.record(user.id(), user.account(), action, targetType, targetName,
                IpUtil.getClientIp(request));
    }
}
