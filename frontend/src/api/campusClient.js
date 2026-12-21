const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(status, detail) {
    super(typeof detail === 'string' ? detail : 'The API rejected the request.')
    this.status = status
    this.detail = detail
  }
}

async function request(path, { signal, body } = {}) {
  const response = await fetch(baseUrl + path, {
    signal,
    ...(body && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new ApiError(response.status, error?.detail)
  }

  return response.json()
}

export function checkHealth(signal) {
  return request('/api/health', { signal })
}

export async function loadCampus(signal) {
  const [catalog, graph] = await Promise.all([
    request('/api/locations', { signal }),
    request('/api/graph', { signal }),
  ])

  return { locations: catalog.locations, graph }
}

export function findRoute(selection, signal) {
  return request('/api/routes/search', { body: selection, signal })
}

export function compareRoutes({ start_id, goal_id }, signal) {
  return request('/api/routes/compare', { body: { start_id, goal_id }, signal })
}
