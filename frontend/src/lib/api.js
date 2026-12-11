function resolveApiRoot() {
  const raw = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '')

  // Safeguard: never allow a deployed production site to call localhost
  if (
    import.meta.env.PROD &&
    typeof window !== 'undefined' &&
    !/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname) &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(raw)
  ) {
    return '/api'
  }

  if (raw.endsWith('/thumbnails')) {
    return raw.slice(0, -'/thumbnails'.length)
  }
  if (raw.endsWith('/api')) {
    return raw
  }
  return `${raw}/api`
}

export const API_ROOT = resolveApiRoot()

export function apiUrl(path) {
  const normalizedPath = path.startsWith('/api/')
    ? path.slice('/api'.length)
    : path.startsWith('/')
      ? path
      : `/${path}`
  return new URL(`${API_ROOT}${normalizedPath}`, window.location.origin).toString()
}

export async function apiRequest(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers)
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(apiUrl(path), { ...options, headers })
  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    const body = await response.text()
    if (body.trimStart().startsWith('<!DOCTYPE html') || contentType.includes('text/html')) {
      throw new Error(
        `The API returned a web page instead of JSON (HTTP ${response.status}). Check the backend URL and make sure the API is running.`,
      )
    }
    throw new Error(`The API returned an unexpected response (HTTP ${response.status}).`)
  }

  const result = await response.json()
  if (!response.ok) {
    const error = new Error(result.error || 'The request could not be completed.')
    error.status = response.status
    error.code = result.code || null
    throw error
  }
  return result
}
