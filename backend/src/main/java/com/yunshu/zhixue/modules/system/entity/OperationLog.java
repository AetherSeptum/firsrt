package com.yunshu.zhixue.modules.system.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 操作日志表 operation_log（审计，无 delete_flag，清空 = 物理删除）。
 */
@Data
@TableName("operation_log")
public class OperationLog {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;
    private String username;
    /** 登录/登出/新增/修改/删除/禁用启用/导出/其他 */
    private String action;
    /** 操作对象类型（中文枚举：后台用户/角色/权限/系统设置/操作日志/登录会话/…） */
    private String targetType;
    private String targetName;
    private String ip;
    private LocalDateTime createdAt;
}
