import { request } from './request'
import type { PageResult } from './student'

export interface UserListItem {
  id: number
  username: string
  mobile: string | null
  email: string | null
  roleId: number
  roleName: string | null
  roleCode: string | null
  status: number
  isBuiltin: number
  lastLoginAt: string | null
  createdAt: string
}

export interface RecentOperation {
  id: number
  action: string
  targetType: string
  targetName: string
  createdAt: string
}

export interface UserDetail extends UserListItem {
  avatarUrl: string | null
  recentOperations: RecentOperation[]
}

export interface RoleOption {
  id: number
  name: string
  code: string
}

export interface UserCreatePayload {
  username: string
  mobile: string
  email?: string
  roleId: number
  password: string
  status: number
}

export interface UserUpdatePayload {
  username: string
  mobile: string
  email?: string
  roleId: number
  newPassword?: string
  status: number
}

export interface UserListParams {
  keyword?: string
  roleId?: number
  status?: number
  page?: number
  pageSize?: number
}

/** 管理端用户管理接口（A-M01 ~ A-M09），前缀 /api/admin/v1/users */
export const userApi = {
  list: (params: UserListParams) =>
    request<PageResult<UserListItem>>({ url: '/users', method: 'get', params }),

  roleOptions: () => request<RoleOption[]>({ url: '/users/role-options', method: 'get' }),

  detail: (id: number) => request<UserDetail>({ url: `/users/${id}/detail`, method: 'get' }),

  create: (data: UserCreatePayload) => request<void>({ url: '/users', method: 'post', data }),

  update: (id: number, data: UserUpdatePayload) => request<void>({ url: `/users/${id}`, method: 'put', data }),

  batchStatus: (ids: number[], status: number) =>
    request<void>({ url: '/users/batch-status', method: 'put', data: { ids, status } }),

  remove: (id: number) => request<void>({ url: `/users/${id}`, method: 'delete' }),

  batchRemove: (ids: number[]) =>
    request<void>({ url: '/users/batch', method: 'delete', data: { ids } }),

  resetPassword: (id: number) =>
    request<{ defaultPassword: string }>({ url: `/users/${id}/reset-password`, method: 'post' }),
}
