import type { Directive } from 'vue'
import { useUserStore } from '@/store/user'

/**
 * 按钮级权限指令 v-permission：无对应权限码时隐藏元素（超级管理员放行）。
 * 用法：v-permission="'user:add'" 或 v-permission="['user:edit', 'user:add']"（任一满足即可）。
 */
export const permissionDirective: Directive<HTMLElement, string | string[]> = {
  mounted(el, binding) {
    const userStore = useUserStore()
    if (userStore.isSuperAdmin) {
      return
    }
    const codes = Array.isArray(binding.value) ? binding.value : [binding.value]
    const allowed = codes.some((code) => userStore.permissions.includes(code))
    if (!allowed) {
      el.remove()
    }
  },
}
