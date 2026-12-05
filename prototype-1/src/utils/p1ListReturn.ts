export function safeP1ListReturn(value: unknown, fallback = '/games'): string {
  if (typeof value !== 'string' || !/^\/(?:games|release-games)(?:\?|$)/.test(value) || /[\\#]/.test(value)) return fallback
  try {
    decodeURIComponent(value)
    const url = new URL(value, window.location.origin)
    return url.origin === window.location.origin && ['/games', '/release-games'].includes(url.pathname) ? url.pathname + url.search : fallback
  } catch { return fallback }
}

const key = 'p1:list-position'
export function rememberP1ListPosition(url: string, scrollY: number) {
  if (!Number.isFinite(scrollY) || scrollY < 0) return
  try { sessionStorage.setItem(key, JSON.stringify({ url: safeP1ListReturn(url), scrollY })) } catch { /* Navigation still works without storage. */ }
}
export function readP1ListPosition(url: string): number | undefined {
  try {
    const record = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    return record?.url === safeP1ListReturn(url) && Number.isFinite(record.scrollY) && record.scrollY >= 0 ? record.scrollY : undefined
  } catch { return undefined }
}
