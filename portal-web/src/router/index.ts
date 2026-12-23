import { createRouter, createWebHistory } from 'vue-router'

/**
 * 学员端路由：公开区（首页/题库/登录注册）+ 登录区（刷题/错题本/路线/AI 面试/个人中心）。
 * 具体页面在各模块开发时按 02 文档 §4.4 逐步补充。
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/home/HomeView.vue'),
      meta: { title: '首页', requiresAuth: false },
    },
  ],
})

export default router
