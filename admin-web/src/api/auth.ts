import { request } from './request'

export interface LoginPayload {
  account: string
  password: string
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface AdminProfile {
  id: number
  account: string
  roleId: number
  roleName: string
  roleCode: string
  permissions: string[]
}

/** 后台认证接口（A-A01 ~ A-A04），前缀 /api/admin/v1/auth */
export const authApi = {
  login: (data: LoginPayload) => request<TokenPair>({ url: '/auth/login', method: 'post', data }),

  refresh: (refreshToken: string) =>
    request<TokenPair>({ url: '/auth/refresh', method: 'post', headers: { 'X-Refresh-Token': refreshToken } }),

  logout: (refreshToken?: string | null) =>
    request<void>({
      url: '/auth/logout',
      method: 'post',
      headers: refreshToken ? { 'X-Refresh-Token': refreshToken } : {},
    }),

  profile: () => request<AdminProfile>({ url: '/auth/profile', method: 'get' }),
}
