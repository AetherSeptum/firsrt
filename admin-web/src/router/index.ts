import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/user'

/**
 * 管理端路由：除登录页外全部挂载在 AdminLayout 下（左侧菜单 + 顶栏 + 内容区）。
 * 页面标题取 route.meta.title（面包屑与浏览器标签标题共用）；各业务页面当前为空白占位，随模块开发逐步落地。
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login/LoginView.vue'),
      meta: { title: '登录', requiresAuth: false },
    },
    {
      path: '/',
      component: () => import('@/layouts/AdminLayout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/views/dashboard/DashboardView.vue'),
          meta: { title: '数据看板', requiresAuth: true },
        },
        // ===== 内容运营 =====
        {
          path: 'subjects',
          name: 'subjects',
          component: () => import('@/views/content/SubjectView.vue'),
          meta: { title: '学科管理', requiresAuth: true },
        },
        {
          path: 'routes',
          name: 'routes',
          component: () => import('@/views/content/RouteView.vue'),
          meta: { title: '学习路线管理', requiresAuth: true },
        },
        {
          path: 'courses',
          name: 'courses',
          component: () => import('@/views/content/CourseView.vue'),
          meta: { title: 'B站课程库', requiresAuth: true },
        },
        {
          path: 'questions',
          name: 'questions',
          component: () => import('@/views/content/QuestionView.vue'),
          meta: { title: '题库管理', requiresAuth: true },
        },
        {
          path: 'interview-questions',
          name: 'interview-questions',
          component: () => import('@/views/content/InterviewQuestionView.vue'),
          meta: { title: '面试题库管理', requiresAuth: true },
        },
        // ===== 用户与权限 =====
        {
          path: 'students',
          name: 'students',
          component: () => import('@/views/student/StudentView.vue'),
          meta: { title: '学员管理', requiresAuth: true },
        },
        {
          path: 'users',
          name: 'users',
          component: () => import('@/views/system/UserView.vue'),
          meta: { title: '用户管理', requiresAuth: true },
        },
        {
          path: 'roles',
          name: 'roles',
          component: () => import('@/views/system/RoleView.vue'),
          meta: { title: '角色管理', requiresAuth: true, superAdminOnly: true },
        },
        // ===== 系统 =====
        {
          path: 'logs',
          name: 'logs',
          component: () => import('@/views/system/LogView.vue'),
          meta: { title: '操作日志', requiresAuth: true },
        },
        {
          path: 'settings',
          name: 'settings',
          component: () => import('@/views/system/SettingsView.vue'),
          meta: { title: '系统设置', requiresAuth: true },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/dashboard',
    },
  ],
})

router.beforeEach(async (to) => {
  const userStore = useUserStore()

  if (to.path === '/login') {
    return userStore.isLoggedIn ? '/dashboard' : true
  }

  if (to.meta.requiresAuth) {
    if (!userStore.isLoggedIn) {
      return { path: '/login', query: { redirect: to.fullPath } }
    }
    if (!userStore.profile) {
      try {
        await userStore.fetchProfile()
      } catch {
        userStore.clear()
        return { path: '/login', query: { redirect: to.fullPath } }
      }
    }
    // 角色管理仅超级管理员可访问（D4-5；后端同样校验）
    if (to.meta.superAdminOnly && !userStore.isSuperAdmin) {
      return '/dashboard'
    }
  }
  return true
})

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} - 云枢智学 · 管理后台` : '云枢智学 · 管理后台'
})

export default router
