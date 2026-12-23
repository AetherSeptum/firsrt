import { request } from './request'

export interface SiteSettings {
  siteName: string
  siteDescription: string | null
  logoUrl: string | null
  defaultAvatar: string | null
}

export interface SiteSettingsPayload {
  siteName: string
  siteDescription: string | null
  logoUrl: string | null
  defaultAvatar: string | null
}

/** 管理端系统设置接口（A-T01 ~ A-T03），前缀 /api/admin/v1/settings */
export const settingsApi = {
  /** A-T01 读取系统设置（登录即可） */
  get: () => request<SiteSettings>({ url: '/settings', method: 'get' }),

  /** A-T02 保存系统设置，返回保存后的最新配置 */
  save: (data: SiteSettingsPayload) => request<SiteSettings>({ url: '/settings', method: 'put', data }),

  /** A-T03 恢复默认设置，返回重置后的最新配置 */
  reset: () => request<SiteSettings>({ url: '/settings/reset', method: 'post' }),
}
