require('dotenv').config()
const express   = require('express')
const bcrypt    = require('bcryptjs')
const jwt       = require('jsonwebtoken')
const cors      = require('cors')
const helmet    = require('helmet')
const morgan    = require('morgan')
const path      = require('path')
const fs        = require('fs')

const app = express()
const PORT       = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'eduspace_secret_2026'
const DATA_PATH  = path.join(__dirname, 'data.json')

const loadData = () => {
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify({ users: [], rooms: [], reservations: [], notifications: [] }, null, 2), 'utf-8')
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'))
  } catch (err) {
    console.error('Failed to load data.json, resetting store:', err.message)
    const empty = { users: [], rooms: [], reservations: [], notifications: [] }
    fs.writeFileSync(DATA_PATH, JSON.stringify(empty, null, 2), 'utf-8')
    return empty
  }
}

const saveData = () => fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8')
let data = loadData()

const sanitize = ({ password, ...u }) => u
const nextId = arr => arr.reduce((max, item) => Math.max(max, item.id || 0), 0) + 1
const overlap = (fromA, toA, fromB, toB) => !(toA <= fromB || fromA >= toB)

app.use(helmet({ contentSecurityPolicy: false }))
app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }))
app.use(morgan('dev'))
app.use(express.json())

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Token manquant' })
  try { req.user = jwt.verify(token, JWT_SECRET); next() }
  catch { res.status(401).json({ error: 'Token invalide' }) }
}

const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' })
  next()
}

const hasConflict = (roomId, date, from, to, excludeId = null) => {
  return data.reservations.find(r =>
    r.room_id === Number(roomId) &&
    r.date === date &&
    r.status !== 'cancelled' &&
    (!excludeId || r.id !== Number(excludeId)) &&
    overlap(from, to, r.time_from, r.time_to)
  )
}

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Champs requis' })
  const user = data.users.find(u => u.email === email && u.active === 1)
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Identifiants incorrects' })
  }
  const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '24h' })
  res.json({ token, user: sanitize(user) })
})

app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password, role = 'student' } = req.body
  if (!name || !email || !password) return res.status(400).json({ error: 'Champs requis' })
  if (role === 'parent') return res.status(400).json({ error: 'Le rôle parent n\u2019est plus disponible' })
  if (data.users.some(u => u.email === email)) return res.status(409).json({ error: 'Email déjà utilisé' })
  const avatars = { student:'👩‍🎓', teacher:'👨‍🏫', admin:'👨‍💼', staff:'🔧' }
  const hashed = await bcrypt.hash(password, 10)
  const user = {
    id: nextId(data.users), name, email, password: hashed, role,
    avatar: avatars[role] || '👤', dept: '', phone: '', bio: '',
    joined: new Date().toISOString().slice(0,10), active: 1,
    created_at: new Date().toISOString()
  }
  data.users.push(user)
  saveData()
  const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '24h' })
  res.status(201).json({ token, user: sanitize(user) })
})

app.get('/api/auth/me', auth, (req, res) => {
  const user = data.users.find(u => u.id === req.user.id)
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' })
  res.json(sanitize(user))
})

app.get('/api/rooms', auth, (req, res) => {
  let rooms = [...data.rooms]
  const { status, floor, type, search } = req.query
  if (status) rooms = rooms.filter(r => r.status === status)
  if (floor !== undefined) rooms = rooms.filter(r => Number(r.floor) === Number(floor))
  if (type) rooms = rooms.filter(r => r.type === type)
  if (search) {
    const query = search.toLowerCase()
    rooms = rooms.filter(r =>
      r.name.toLowerCase().includes(query) ||
      r.code.toLowerCase().includes(query) ||
      (r.building||'').toLowerCase().includes(query)
    )
  }
  rooms.sort((a, b) => {
    if (a.building !== b.building) return a.building.localeCompare(b.building)
    if (a.floor !== b.floor) return a.floor - b.floor
    return a.name.localeCompare(b.name)
  })
  res.json(rooms)
})

app.get('/api/rooms/:id', auth, (req, res) => {
  const room = data.rooms.find(r => r.id === Number(req.params.id))
  if (!room) return res.status(404).json({ error: 'Salle introuvable' })
  res.json(room)
})

app.post('/api/rooms', auth, adminOnly, (req, res) => {
  const { code, name, building = '', floor = 1, capacity = 30, area = 60, type = 'classroom', equipment = [], status = 'available', pos_x = 0, pos_z = 0 } = req.body
  if (!code || !name) return res.status(400).json({ error: 'Code et nom requis' })
  const room = {
    id: nextId(data.rooms), code, name, building, floor: Number(floor), capacity: Number(capacity),
    area: Number(area), type, equipment: Array.isArray(equipment) ? equipment : [], status, pos_x: Number(pos_x), pos_z: Number(pos_z),
    created_at: new Date().toISOString()
  }
  data.rooms.push(room)
  saveData()
  res.status(201).json(room)
})

app.put('/api/rooms/:id', auth, adminOnly, (req, res) => {
  const room = data.rooms.find(r => r.id === Number(req.params.id))
  if (!room) return res.status(404).json({ error: 'Salle introuvable' })
  const { name, building, floor, capacity, area, type, equipment, status } = req.body
  if (name !== undefined) room.name = name
  if (building !== undefined) room.building = building
  if (floor !== undefined) room.floor = Number(floor)
  if (capacity !== undefined) room.capacity = Number(capacity)
  if (area !== undefined) room.area = Number(area)
  if (type !== undefined) room.type = type
  if (equipment !== undefined) room.equipment = Array.isArray(equipment) ? equipment : room.equipment
  if (status !== undefined) room.status = status
  saveData()
  res.json(room)
})

app.patch('/api/rooms/:id/status', auth, adminOnly, (req, res) => {
  const room = data.rooms.find(r => r.id === Number(req.params.id))
  if (!room) return res.status(404).json({ error: 'Salle introuvable' })
  const { status } = req.body
  if (!['available','reserved','occupied','maintenance'].includes(status)) return res.status(400).json({ error: 'Statut invalide' })
  room.status = status
  saveData()
  res.json({ success: true, status })
})

app.delete('/api/rooms/:id', auth, adminOnly, (req, res) => {
  const index = data.rooms.findIndex(r => r.id === Number(req.params.id))
  if (index === -1) return res.status(404).json({ error: 'Salle introuvable' })
  data.rooms.splice(index, 1)
  saveData()
  res.json({ success: true })
})

app.post('/api/rooms/:id/check', auth, (req, res) => {
  const { date, from, to, excludeId } = req.body
  const conflict = hasConflict(req.params.id, date, from, to, excludeId)
  res.json({ available: !conflict, conflictId: conflict?.id || null })
})

app.get('/api/reservations', auth, (req, res) => {
  let reservations = [...data.reservations]
  if (req.user.role === 'student') reservations = reservations.filter(r => r.user_id === req.user.id)
  const { status, date, roomId } = req.query
  if (status) reservations = reservations.filter(r => r.status === status)
  if (date) reservations = reservations.filter(r => r.date === date)
  if (roomId) reservations = reservations.filter(r => r.room_id === Number(roomId))
  reservations.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  const result = reservations.map(r => {
    const user = data.users.find(u => u.id === r.user_id) || {}
    const room = data.rooms.find(x => x.id === r.room_id) || {}
    return {
      ...r,
      user_name: user.name || '',
      user_email: user.email || '',
      user_avatar: user.avatar || '',
      user_role: user.role || '',
      room_name: room.name || '',
      room_code: room.code || '',
      building: room.building || '',
      room_floor: room.floor || 0,
      room_capacity: room.capacity || 0
    }
  })
  res.json(result)
})

app.post('/api/reservations', auth, (req, res) => {
  const { roomId, date, from, to, purpose, note = '' } = req.body
  if (!roomId || !date || !from || !to || !purpose) return res.status(400).json({ error: 'Champs requis manquants' })
  if (from >= to) return res.status(400).json({ error: 'Heure de fin invalide' })
  const room = data.rooms.find(r => r.id === Number(roomId))
  if (!room) return res.status(404).json({ error: 'Salle introuvable' })
  if (hasConflict(roomId, date, from, to)) return res.status(409).json({ error: 'conflict' })
  const status = req.user.role === 'admin' ? 'confirmed' : 'pending'
  const reservation = {
    id: nextId(data.reservations), room_id: Number(roomId), user_id: req.user.id,
    date, time_from: from, time_to: to, purpose, note, status,
    approved_by: status === 'confirmed' ? req.user.id : null,
    created_at: new Date().toISOString(), updated_at: new Date().toISOString()
  }
  data.reservations.push(reservation)
  if (status === 'confirmed') room.status = 'reserved'
  const adminMessage = `Nouvelle réservation: ${room.name} le ${date}`
  data.users.filter(u => u.role === 'admin').forEach(admin => {
    data.notifications.push({ id: nextId(data.notifications), user_id: admin.id, type: 'info', message: adminMessage, read: 0, created_at: new Date().toISOString() })
  })
  saveData()
  res.status(201).json({ id: reservation.id, status })
})

app.put('/api/reservations/:id', auth, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' })
  const reservation = data.reservations.find(r => r.id === Number(req.params.id))
  if (!reservation) return res.status(404).json({ error: 'Réservation introuvable' })
  const { status, note } = req.body
  if (status !== undefined) reservation.status = status
  if (note !== undefined) reservation.note = note
  reservation.approved_by = req.user.id
  reservation.updated_at = new Date().toISOString()
  const room = data.rooms.find(r => r.id === reservation.room_id)
  if (status === 'confirmed' && room) room.status = 'reserved'
  if (status === 'cancelled' && room) {
    const otherConfirmed = data.reservations.some(r => r.room_id === room.id && r.status === 'confirmed' && r.id !== reservation.id)
    if (!otherConfirmed) room.status = 'available'
  }
  data.notifications.push({ id: nextId(data.notifications), user_id: reservation.user_id, type: status === 'confirmed' ? 'success' : 'warning', message: `Réservation ${status === 'confirmed' ? 'confirmée' : 'annulée'}`, read: 0, created_at: new Date().toISOString() })
  saveData()
  res.json({ success: true, status })
})

app.delete('/api/reservations/:id', auth, (req, res) => {
  const reservation = data.reservations.find(r => r.id === Number(req.params.id))
  if (!reservation) return res.status(404).json({ error: 'Réservation introuvable' })
  if (req.user.role === 'student' && reservation.user_id !== req.user.id) return res.status(403).json({ error: 'Accès refusé' })
  reservation.status = 'cancelled'
  reservation.updated_at = new Date().toISOString()
  const room = data.rooms.find(r => r.id === reservation.room_id)
  if (room) {
    const otherConfirmed = data.reservations.some(r => r.room_id === room.id && r.status === 'confirmed' && r.id !== reservation.id)
    if (!otherConfirmed) room.status = 'available'
  }
  saveData()
  res.json({ success: true })
})

app.get('/api/users', auth, (req, res) => {
  let users = data.users.filter(u => u.active === 1)
  const { role, search } = req.query
  if (role) users = users.filter(u => u.role === role)
  if (search) {
    const q = search.toLowerCase()
    users = users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
  }
  users.sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name))
  res.json(users.map(u => sanitize(u)))
})

app.put('/api/users/:id', auth, (req, res) => {
  if (req.user.role !== 'admin' && req.user.id !== Number(req.params.id)) return res.status(403).json({ error: 'Accès refusé' })
  const user = data.users.find(u => u.id === Number(req.params.id))
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' })
  const { name, dept, phone, bio } = req.body
  if (name !== undefined) user.name = name
  if (dept !== undefined) user.dept = dept
  if (phone !== undefined) user.phone = phone
  if (bio !== undefined) user.bio = bio
  saveData()
  res.json(sanitize(user))
})

app.get('/api/notifications', auth, (req, res) => {
  const notifications = data.notifications
    .filter(n => n.user_id === req.user.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  res.json(notifications)
})

app.patch('/api/notifications/read-all', auth, (req, res) => {
  data.notifications.filter(n => n.user_id === req.user.id).forEach(n => { n.read = 1 })
  saveData()
  res.json({ success: true })
})

app.get('/api/stats', auth, (req, res) => {
  if (!['admin','teacher'].includes(req.user.role)) return res.status(403).json({ error: 'Accès refusé' })
  const roomsCount = data.rooms.length
  const availableCount = data.rooms.filter(r => r.status === 'available').length
  const confirmedCount = data.reservations.filter(r => r.status === 'confirmed').length
  const pendingCount = data.reservations.filter(r => r.status === 'pending').length
  const studentsCount = data.users.filter(u => u.role === 'student' && u.active === 1).length
  const teachersCount = data.users.filter(u => u.role === 'teacher' && u.active === 1).length
  const totalCount = data.users.filter(u => u.active === 1).length
  const roomCounts = data.reservations.reduce((acc, r) => {
    acc[r.room_id] = (acc[r.room_id] || 0) + 1
    return acc
  }, {})
  const topRooms = Object.entries(roomCounts)
    .map(([roomId, count]) => {
      const room = data.rooms.find(r => r.id === Number(roomId)) || {}
      return { name: room.name || '', code: room.code || '', count }
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
  res.json({
    totalRooms: roomsCount,
    available: availableCount,
    reserved: roomsCount - availableCount,
    occupancyRate: roomsCount ? Math.round(((roomsCount - availableCount) / roomsCount) * 100) : 0,
    confirmed: confirmedCount,
    pending: pendingCount,
    totalStudents: studentsCount,
    totalTeachers: teachersCount,
    totalUsers: totalCount,
    topRooms
  })
})

app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '1.0.0', time: new Date().toISOString() }))

app.use((req, res) => res.status(404).json({ error: `Route ${req.path} introuvable` }))
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Erreur serveur' }) })

app.listen(PORT, () => {
  console.log(`\n╔══════════════════════════════════╗`)
  console.log(`║  🏫 EduSpace API → Port ${PORT}     ║`)
  console.log(`╚══════════════════════════════════╝`)
  console.log(`\n  GET  /api/rooms`)
  console.log(`  POST /api/auth/login`)
  console.log(`  POST /api/reservations`)
  console.log(`  GET  /api/stats\n`)
})
