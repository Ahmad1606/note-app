// Every request to the backend goes through this file.
const BASE = '/api/notes'

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })

  // 204 = success with no body (used by DELETE)
  if (res.status === 204) return null

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }

  return data
}

export const api = {
  list: (search = '') =>
    request(search ? `${BASE}?search=${encodeURIComponent(search)}` : BASE),

  create: (note) =>
    request(BASE, { method: 'POST', body: JSON.stringify(note) }),

  update: (id, note) =>
    request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(note) }),

  remove: (id) =>
    request(`${BASE}/${id}`, { method: 'DELETE' })
}