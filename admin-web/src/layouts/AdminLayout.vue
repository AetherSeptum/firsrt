<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowRight, Expand, MagicStick, SwitchButton } from '@element-plus/icons-vue'
import { ADMIN_MENU_GROUPS, type AdminMenuItem } from './admin-menu'
import { useUserStore } from '@/store/user'

/**
 * 管理端整体布局：左侧固定菜单 + 顶部栏（面包屑 / 用户信息）+ 内容区，窄屏侧栏改为抽屉。
 * 用户信息来自 A-A04 权限上下文；菜单按当前账号权限码过滤（超管可见全部，含仅超管可见的角色管理）。
 */
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const sideOpen = ref(false)
const activePath = computed(() => route.path)
const currentTitle = computed(() => (route.meta.title as string | undefined) ?? '数据看板')
const portalUrl = import.meta.env.VITE_PORTAL_URL || '/'

const displayName = computed(() => userStore.account || '管理员')
const displayRole = computed(() => userStore.roleName || '管理员')
const avatarChar = computed(() => displayName.value.charAt(0).toUpperCase())

function canAccess(item: AdminMenuItem): boolean {
  if (item.superAdminOnly) {
    return userStore.isSuperAdmin
  }
  if (!item.permission) {
    return true
  }
  return userStore.isSuperAdmin || userStore.permissions.includes(item.permission)
}

const visibleMenuGroups = computed(() =>
  ADMIN_MENU_GROUPS.map((group) => ({
    title: group.title,
    items: group.items.filter(canAccess),
  })).filter((group) => group.items.length > 0),
)

// 路由切换后自动收起移动端侧栏
watch(
  () => route.fullPath,
  () => {
    sideOpen.value = false
  },
)

function handleLogout() {
  ElMessageBox.confirm('确定退出运营后台吗？', '退出登录', {
    confirmButtonText: '退出登录',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      await userStore.logout()
      ElMessage.success('已退出登录')
      await router.replace('/login')
    })
    .catch(() => {})
}
</script>

<template>
  <div class="a-shell">
    <aside class="a-side" :class="{ open: sideOpen }">
      <router-link class="a-brand" to="/dashboard">
        <span class="brand-logo">
          <el-icon :size="20"><MagicStick /></el-icon>
        </span>
        <span class="a-brand-name">云枢智学</span>
        <span class="a-brand-tag">运营后台</span>
      </router-link>

      <nav class="a-nav">
        <div v-for="group in visibleMenuGroups" :key="group.title" class="a-nav-group">
          <div class="a-nav-title">{{ group.title }}</div>
          <router-link
            v-for="item in group.items"
            :key="item.path"
            :to="item.path"
            class="a-nav-item"
            :class="{ active: activePath === item.path }"
          >
            <el-icon :size="17"><component :is="item.icon" /></el-icon>
            <span>{{ item.title }}</span>
            <i v-if="activePath === item.path" class="a-nav-dot" />
          </router-link>
        </div>
      </nav>

      <div class="a-side-foot">
        <div class="a-user-mini">
          <span class="avatar">{{ avatarChar }}</span>
          <div>
            <b>{{ displayName }}</b>
            <small>{{ displayRole }}</small>
          </div>
        </div>
      </div>
    </aside>

    <div class="a-side-mask" :class="{ show: sideOpen }" @click="sideOpen = false" />

    <div class="a-main">
      <header class="a-top">
        <button class="icon-btn a-menu" type="button" title="展开菜单" @click="sideOpen = true">
          <el-icon :size="20"><Expand /></el-icon>
        </button>
        <div class="a-crumb">
          <span>运营后台</span>
          <el-icon :size="13"><ArrowRight /></el-icon>
          <b>{{ currentTitle }}</b>
        </div>

        <div class="a-top-right">
          <a class="a-link-btn" :href="portalUrl" target="_blank" rel="noopener">前往学员端</a>
          <div class="a-top-user">
            <span class="avatar sm">{{ avatarChar }}</span>
            <div>
              <b>{{ displayName }}</b>
              <small>{{ displayRole }}</small>
            </div>
          </div>
          <button class="icon-btn" type="button" title="退出登录" @click="handleLogout">
            <el-icon :size="17"><SwitchButton /></el-icon>
          </button>
        </div>
      </header>

      <main class="a-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.a-shell {
  min-height: 100vh;
  background: var(--bg);
}

/* ===== 左侧栏 ===== */
.a-side {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: 236px;
  background: #fff;
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  z-index: 60;
}

.a-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 18px 16px 14px;
  color: var(--ink);
  text-decoration: none;
}

.brand-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
  color: #fff;
  flex-shrink: 0;
}

.a-brand-name {
  font-weight: 800;
  font-size: 16.5px;
}

.a-brand-tag {
  font-size: 10.5px;
  background: var(--primary-soft);
  color: var(--primary-ink);
  padding: 2px 6px;
  border-radius: 6px;
  font-weight: 700;
  margin-left: auto;
  white-space: nowrap;
}

.a-nav {
  flex: 1;
  overflow-y: auto;
  padding: 4px 12px 12px;
}

.a-nav-group {
  margin-bottom: 12px;
}

.a-nav-title {
  font-size: 11px;
  color: #9aa1b5;
  letter-spacing: 0.06em;
  padding: 8px 10px 6px;
  font-weight: 700;
}

.a-nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 10px;
  color: var(--ink-2);
  text-decoration: none;
  font-size: 13.5px;
  margin-bottom: 2px;
  position: relative;
  transition: 0.15s;
}

.a-nav-item:hover {
  background: #f5f6fb;
  color: var(--ink);
}

.a-nav-item.active {
  background: var(--primary-soft);
  color: var(--primary-ink);
  font-weight: 700;
}

.a-nav-dot {
  position: absolute;
  right: 10px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--primary);
}

.a-side-foot {
  padding: 12px 14px 16px;
  border-top: 1px solid var(--line-2);
}

.a-user-mini {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 4px;
}

.a-user-mini b,
.a-top-user b {
  display: block;
  font-size: 13px;
  line-height: 1.35;
  color: var(--ink);
}

.a-user-mini small,
.a-top-user small {
  display: block;
  font-size: 11.5px;
  color: var(--muted);
}

.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.avatar.sm {
  width: 30px;
  height: 30px;
  font-size: 12px;
}

/* ===== 主区域 ===== */
.a-main {
  margin-left: 236px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.a-top {
  height: 64px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 26px;
  position: sticky;
  top: 0;
  z-index: 40;
}

.a-crumb {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: var(--muted);
}

.a-crumb b {
  color: var(--ink);
  font-size: 14px;
}

.a-top-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.a-link-btn {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 12px;
  border-radius: 8px;
  background: var(--primary-soft);
  color: var(--primary-ink);
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: 0.15s;
}

.a-link-btn:hover {
  background: #e3e6ff;
}

.a-top-user {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
}

.a-top-user b {
  font-size: 12.5px;
  line-height: 1.25;
}

.a-top-user small {
  font-size: 11px;
  line-height: 1.25;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--ink-2);
  cursor: pointer;
  transition: 0.15s;
}

.icon-btn:hover {
  background: #f5f6fb;
  color: var(--ink);
}

.a-menu {
  display: none;
}

.a-side-mask {
  display: none;
}

.a-content {
  padding: 26px 28px 50px;
  max-width: 1440px;
  width: 100%;
  margin: 0 auto;
  flex: 1;
}

@media (max-width: 1024px) {
  .a-side {
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    box-shadow: 20px 0 50px -30px rgba(0, 0, 0, 0.3);
  }

  .a-side.open {
    transform: none;
  }

  .a-side-mask.show {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(15, 20, 42, 0.45);
    z-index: 55;
  }

  .a-main {
    margin-left: 0;
  }

  .a-menu {
    display: inline-flex;
  }

  .a-top {
    padding: 0 16px;
  }

  .a-content {
    padding: 20px 18px 44px;
  }
}

@media (max-width: 640px) {
  .a-top-user,
  .a-crumb span,
  .a-crumb .el-icon {
    display: none;
  }

  .a-content {
    padding: 16px 12px 36px;
  }
}
</style>
