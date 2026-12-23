package com.yunshu.zhixue.modules.system.dto;

/**
 * A-L04 权限树叶子节点：{@code { id, name, code, checked }}。
 */
public record PermissionLeafVO(Long id, String name, String code, boolean checked) {
}
