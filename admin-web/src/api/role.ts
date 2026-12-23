import { request } from './request'

export interface RoleItem {
  id: number
  name: string
  code: string
  description: string | null
  userCount: number
  isSuperAdmin: boolean
  permissions: string[]
}

export interface PermissionLeaf {
  id: number
  name: string
  code: string
  checked: boolean
}

export interface PermissionGroup {
  id: number
  name: string
  code: string
  permissions: PermissionLeaf[]
}

export interface RoleCreatePayload {
  name: string
  code: string
  description?: string
}

/** 管理端角色权限接口（A-L01 ~ A-L05，仅超级管理员），前缀 /api/admin/v1 */
export const roleApi = {
  list: () => request<RoleItem[]>({ url: '/roles', method: 'get' }),

  create: (data: RoleCreatePayload) => request<void>({ url: '/roles', method: 'post', data }),

  remove: (id: number) => request<void>({ url: `/roles/${id}`, method: 'delete' }),

  permissionTree: (roleId?: number) =>
    request<PermissionGroup[]>({
      url: '/permissions/tree',
      method: 'get',
      params: roleId != null ? { roleId } : {},
    }),

  savePermissions: (roleId: number, permissionIds: number[]) =>
    request<void>({ url: `/roles/${roleId}/permissions`, method: 'put', data: { permissionIds } }),
}
