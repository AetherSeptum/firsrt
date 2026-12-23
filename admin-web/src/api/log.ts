import http, { request } from './request'
import type { PageResult } from './student'

export interface OperationLogItem {
  id: number
  username: string
  action: string
  targetType: string
  targetName: string
  ip: string
  createdAt: string
}

export interface OperationLogParams {
  keyword?: string
  operationType?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}

/** 管理端操作日志接口（A-G01 ~ A-G04），前缀 /api/admin/v1/logs，权限 system:log_view */
export const logApi = {
  list: (params: OperationLogParams) =>
    request<PageResult<OperationLogItem>>({ url: '/logs', method: 'get', params }),

  detail: (id: number) => request<OperationLogItem>({ url: `/logs/${id}`, method: 'get' }),

  /** A-G03 导出 CSV：携带 Authorization 取回 blob */
  exportCsv: (params: Omit<OperationLogParams, 'page' | 'pageSize'>) =>
    http.get<Blob>('/logs/export', { params, responseType: 'blob' }),

  /** A-G04 清空日志（物理删除，清空动作本身留痕一条） */
  clear: () => request<void>({ url: '/logs', method: 'delete' }),
}
