// ─── EduSpace API Client ───────────────────────────────────────────
// Connects React frontend to the Node.js/SQLite backend

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

// Token stored in memory (no localStorage for Antigravity compatibility)
let _token = null

const api = {
  // ── Token management ──────────────────────────────────────────────
  setToken(token) { _token = token },
  getToken()      { return _token },
  clearToken()    { _token = null },

  // ── Core request ──────────────────────────────────────────────────
  async request(method, path, body = null) {
    const headers = { 'Content-Type': 'application/json' }
    if (_token) headers['Authorization'] = `Bearer ${_token}`
    const opts = { method, headers }
    if (body) opts.body = JSON.stringify(body)
    try {
      const res  = await fetch(`${BASE}${path}`, opts)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
      return { ok: true, data, status: res.status }
    } catch (err) {
      console.error(`[API] ${method} ${path}:`, err.message)
      return { ok: false, error: err.message }
    }
  },

  get:    (p)      => api.request('GET',    p),
  post:   (p, b)   => api.request('POST',   p, b),
  put:    (p, b)   => api.request('PUT',    p, b),
  patch:  (p, b)   => api.request('PATCH',  p, b),
  delete: (p)      => api.request('DELETE', p),

  // ── Auth ──────────────────────────────────────────────────────────
  login:   (email, password) => api.post('/auth/login',  { email, password }),
  signup:  (form)            => api.post('/auth/signup', form),
  me:      ()                => api.get('/auth/me'),

  // ── Rooms ─────────────────────────────────────────────────────────
  getRooms:      (params={}) => api.get(`/rooms?${new URLSearchParams(params)}`),
  getRoom:       (id)        => api.get(`/rooms/${id}`),
  createRoom:    (data)      => api.post('/rooms', data),
  updateRoom:    (id, data)  => api.put(`/rooms/${id}`, data),
  setRoomStatus: (id, status)=> api.patch(`/rooms/${id}/status`, { status }),
  deleteRoom:    (id)        => api.delete(`/rooms/${id}`),
  checkRoom:     (id, data)  => api.post(`/rooms/${id}/check`, data),

  // ── Reservations ──────────────────────────────────────────────────
  getReservations:  (params={}) => api.get(`/reservations?${new URLSearchParams(params)}`),
  createReservation:(data)      => api.post('/reservations', data),
  updateReservation:(id, data)  => api.put(`/reservations/${id}`, data),
  cancelReservation:(id)        => api.delete(`/reservations/${id}`),

  // ── Users ─────────────────────────────────────────────────────────
  getUsers:    (params={}) => api.get(`/users?${new URLSearchParams(params)}`),
  updateUser:  (id, data)  => api.put(`/users/${id}`, data),

  // ── Notifications ─────────────────────────────────────────────────
  getNotifications: ()  => api.get('/notifications'),
  markAllRead:      ()  => api.patch('/notifications/read-all'),

  // ── Stats ─────────────────────────────────────────────────────────
  getStats: () => api.get('/stats'),
  health:   () => api.get('/health'),
}

export default api
