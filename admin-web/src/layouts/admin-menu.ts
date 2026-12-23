import { markRaw, type Component } from 'vue'
import {
  ChatDotRound,
  Collection,
  DataAnalysis,
  EditPen,
  Key,
  List,
  MapLocation,
  Setting,
  User,
  UserFilled,
  VideoPlay,
} from '@element-plus/icons-vue'

/**
 * 管理端左侧菜单配置（与 04 文档附录 A 权限码对齐）。
 * permission 字段为查看该页面所需的权限码；后台认证模块落地后按 GET /auth/profile 的 permissions 动态过滤菜单。
 */
export interface AdminMenuItem {
  path: string
  title: string
  icon: Component
  permission?: string
  /** 仅超级管理员可见（D4-5：角色管理不设权限码） */
  superAdminOnly?: boolean
}

export interface AdminMenuGroup {
  title: string
  items: AdminMenuItem[]
}

export const ADMIN_MENU_GROUPS: AdminMenuGroup[] = [
  {
    title: '概览',
    items: [
      { path: '/dashboard', title: '数据看板', icon: markRaw(DataAnalysis), permission: 'dashboard:view' },
    ],
  },
  {
    title: '内容运营',
    items: [
      { path: '/subjects', title: '学科管理', icon: markRaw(Collection), permission: 'subject:view' },
      { path: '/routes', title: '学习路线管理', icon: markRaw(MapLocation), permission: 'route:view' },
      { path: '/courses', title: 'B站课程库', icon: markRaw(VideoPlay), permission: 'course:view' },
      { path: '/questions', title: '题库管理', icon: markRaw(EditPen), permission: 'question:view' },
      { path: '/interview-questions', title: '面试题库管理', icon: markRaw(ChatDotRound), permission: 'interviewbank:view' },
    ],
  },
  {
    title: '用户与权限',
    items: [
      { path: '/students', title: '学员管理', icon: markRaw(UserFilled), permission: 'student:view' },
      { path: '/users', title: '用户管理', icon: markRaw(User), permission: 'user:view' },
      { path: '/roles', title: '角色管理', icon: markRaw(Key), superAdminOnly: true },
    ],
  },
  {
    title: '系统',
    items: [
      { path: '/logs', title: '操作日志', icon: markRaw(List), permission: 'system:log_view' },
      { path: '/settings', title: '系统设置', icon: markRaw(Setting), permission: 'system:setting' },
    ],
  },
]
