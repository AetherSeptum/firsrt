import { defineStore } from 'pinia'
import { authApi, type AdminProfile, type LoginPayload, type TokenPair } from '@/api/auth'
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from '@/utils/token'

/**
 * 管理端登录态与权限上下文（与学员端完全独立）。
 * profile 由 A-A04 回填，AdminLayout 菜单过滤与后续 v-permission 均依赖 permissions / roleCode。
 */
export const useUserStore = defineStore('user', {
  state: () => ({
    accessToken: getAccessToken(),
    refreshToken: getRefreshToken(),
    profile: null as AdminProfile | null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.accessToken,
    isSuperAdmin: (state) => state.profile?.roleCode === 'super_admin',
    permissions: (state) => state.profile?.permissions ?? [],
    account: (state) => state.profile?.account ?? '',
    roleName: (state) => state.profile?.roleName ?? '',
  },

  actions: {
    applyTokens(pair: TokenPair) {
      this.accessToken = pair.accessToken
      this.refreshToken = pair.refreshToken
      setTokens(pair.accessToken, pair.refreshToken)
    },

    async login(payload: LoginPayload) {
      const pair = await authApi.login(payload)
      this.applyTokens(pair)
      await this.fetchProfile()
    },

    async fetchProfile() {
      const profile = await authApi.profile()
      this.profile = profile
      return profile
    },

    /** 登出：通知后端拉黑访问令牌并吊销刷新令牌；网络异常也不阻断本地退出 */
    async logout() {
      try {
        await authApi.logout(this.refreshToken)
      } catch {
        // 令牌可能已失效，忽略后继续清理本地状态
      }
      this.clear()
    },

    clear() {
      this.accessToken = null
      this.refreshToken = null
      this.profile = null
      clearTokens()
    },
  },
})
