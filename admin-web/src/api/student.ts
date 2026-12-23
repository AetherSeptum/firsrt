import http, { request } from './request'

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface StudentListItem {
  id: number
  nickname: string
  avatar: string | null
  mobile: string
  createdAt: string
  lastLoginAt: string | null
  status: number
  studyDays: number
  practiceCount: number
  interviewCount: number
}

export interface StudentDetail {
  id: number
  nickname: string
  avatar: string | null
  mobile: string
  email: string | null
  gender: number
  createdAt: string
  lastLoginAt: string | null
  status: number
  studyDays: number
  courseCount: number
  practiceCount: number
  accuracyRate: number
  interviewCount: number
}

export interface StudentInterview {
  id: number
  completedAt: string
  subjectName: string | null
  difficulty: number
  questionCount: number
  overallScore: number | null
}

export interface StudentListParams {
  keyword?: string
  status?: number
  page?: number
  pageSize?: number
}

/** 管理端学员管理接口（A-U01 ~ A-U08），前缀 /api/admin/v1/students */
export const studentApi = {
  list: (params: StudentListParams) =>
    request<PageResult<StudentListItem>>({ url: '/students', method: 'get', params }),

  detail: (id: number) => request<StudentDetail>({ url: `/students/${id}/detail`, method: 'get' }),

  interviews: (id: number, params: { page?: number; pageSize?: number }) =>
    request<PageResult<StudentInterview>>({ url: `/students/${id}/interviews`, method: 'get', params }),

  updateStatus: (id: number, status: number) =>
    request<void>({ url: `/students/${id}/status`, method: 'put', data: { status } }),

  batchStatus: (ids: number[], status: number) =>
    request<void>({ url: '/students/batch-status', method: 'put', data: { ids, status } }),

  remove: (id: number) => request<void>({ url: `/students/${id}`, method: 'delete' }),

  batchRemove: (ids: number[]) =>
    request<void>({ url: '/students/batch', method: 'delete', data: { ids } }),

  /** A-U08 导出 Excel：携带 Authorization 取回 blob（不把令牌放 URL） */
  exportExcel: (params: { keyword?: string; status?: number }) =>
    http.get<Blob>('/students/export', { params, responseType: 'blob' }),
}
