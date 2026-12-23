import axios, { AxiosError, AxiosHeaders, type AxiosRequestConfig } from 'axios'
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from '@/utils/token'

/**
 * 统一响应结构（04 §2.3）：成功 {code:0, message, data}；失败按真实 HTTP 状态码返回，带业务码 message / fieldErrors。
 */
export interface ApiEnvelope<T> {
  code: number
  message: string
  data: T
  fieldErrors?: { field: string; reason: string }[] | null
}

export interface FieldErrorItem {
  field: string
  reason: string
}

/** 业务/网络错误（code 为业务码；-1 表示网络不可达） */
export class ApiError extends Error {
  readonly code: number
  readonly status?: number
  readonly fieldErrors?: FieldErrorItem[]

  constructor(code: number, message: string, status?: number, fieldErrors?: FieldErrorItem[]) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

interface TokenPair {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

type RetryConfig = AxiosRequestConfig & { _retried?: boolean }

const baseURL = import.meta.env.VITE_API_BASE
const http = axios.create({ baseURL, timeout: 15000 })

// 刷新令牌单飞：同一时刻多个 401 只发起一次刷新
let refreshPromise: Promise<string> | null = null

async function refreshAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    throw new Error('缺少刷新令牌')
  }
  const resp = await axios.post<ApiEnvelope<TokenPair>>(`${baseURL}/auth/refresh`, null, {
    headers: { 'X-Refresh-Token': refreshToken },
    timeout: 15000,
  })
  const body = resp.data
  if (body.code !== 0 || !body.data) {
    throw new Error(body.message || '刷新令牌失败')
  }
  setTokens(body.data.accessToken, body.data.refreshToken)
  return body.data.accessToken
}

http.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

http.interceptors.response.use(
  (response) => {
    // 文件下载类（blob）直接返回原始响应，由调用方处理
    if (response.config.responseType === 'blob') {
      return response
    }
    const body = response.data as ApiEnvelope<unknown>
    if (body && typeof body.code === 'number' && body.code !== 0) {
      return Promise.reject(new ApiError(body.code, body.message, response.status, body.fieldErrors ?? undefined))
    }
    return response
  },
  async (error: AxiosError<ApiEnvelope<unknown>>) => {
    const { response, config } = error
    if (!response || !config) {
      return Promise.reject(new ApiError(-1, '网络异常，请确认后端服务已启动'))
    }

    const body = response.data
    const url = config.url ?? ''
    const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/refresh')

    // 访问令牌失效：尝试用刷新令牌续期后重试原请求一次
    if (response.status === 401 && !isAuthEndpoint && !(config as RetryConfig)._retried && getRefreshToken()) {
      try {
        refreshPromise = refreshPromise ?? refreshAccessToken().finally(() => { refreshPromise = null })
        const newAccessToken = await refreshPromise
        ;(config as RetryConfig)._retried = true
        config.headers = AxiosHeaders.from(config.headers)
        config.headers.set('Authorization', `Bearer ${newAccessToken}`)
        return http.request(config)
      } catch {
        // 刷新失败：清理登录态并回到登录页
      }
    }

    if (response.status === 401 && !isAuthEndpoint) {
      clearTokens()
      const loginUrl = `${import.meta.env.BASE_URL}login`
      if (!window.location.pathname.endsWith('/login')) {
        window.location.href = loginUrl
      }
    }

    const code = body?.code ?? response.status
    const message = body?.message ?? `请求失败（${response.status}）`
    return Promise.reject(new ApiError(code, message, response.status, body?.fieldErrors ?? undefined))
  },
)

/** 发起请求并解包统一响应体中的 data */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await http.request<ApiEnvelope<T>>(config)
  return response.data.data
}

export default http
