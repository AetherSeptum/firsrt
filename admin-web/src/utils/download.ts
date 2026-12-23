/**
 * 下载文件名解析（04 §2.10，Y7）：优先 RFC 5987 的 filename*=UTF-8''...，再退回 filename="..."。
 */
export function parseDownloadFilename(disposition: string | undefined | null, fallback: string): string {
  if (!disposition) {
    return fallback
  }
  const star = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(disposition)
  if (star?.[1]) {
    try {
      return decodeURIComponent(star[1].trim().replace(/^"|"$/g, ''))
    } catch {
      // 解析失败时继续尝试普通 filename
    }
  }
  const plain = /filename\s*=\s*"([^"]+)"/i.exec(disposition) ?? /filename\s*=\s*([^;]+)/i.exec(disposition)
  if (plain?.[1]) {
    return plain[1].trim().replace(/^"|"$/g, '')
  }
  return fallback
}

/** 触发浏览器本地保存 */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
