package com.yunshu.zhixue.modules.system.dto;

import java.util.List;

/**
 * A-L04 权限树组节点：{@code { id, name, code, permissions: [...] }}（组节点不下发 checked）。
 */
public record PermissionTreeGroupVO(Long id, String name, String code, List<PermissionLeafVO> permissions) {
}
