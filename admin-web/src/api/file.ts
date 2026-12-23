import { request } from './request'

/** 管理端文件接口（A-F01），前缀 /api/admin/v1/files，登录即可 */
export const fileApi = {
  /** 上传图片：JPG/PNG，≤5MB，宽高 ≤1024×1024，返回直链 { url } */
  uploadImage: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return request<{ url: string }>({ url: '/files/image', method: 'post', data: formData })
  },
}
