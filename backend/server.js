// Phải là import đầu tiên: nạp .env trước khi các module khác đọc process.env
import 'dotenv/config'

import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { connectDB } from './src/config/db.js'

import { AppError } from './src/utils/appError.js'
import { globalLimiter } from './src/middleware/rateLimiter.js'
import apiRoutes from './src/routes/index.js'

const app = express()

// Hỗ trợ reverse proxy (Vercel, Nginx, Cloudflare) để rate-limiter nhận đúng IP client
app.set('trust proxy', 1)

// ── Bảo mật HTTP headers ─────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // cho phép load ảnh từ CDN
}))

// ── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const isAllowedOrigin = (origin) => {
  if (!origin) return true
  if (allowedOrigins.includes(origin)) return true
  try {
    const { hostname } = new URL(origin)
    return hostname === 'vercel.app' || hostname.endsWith('.vercel.app')
  } catch {
    return false
  }
}

app.use(cors({
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) return callback(null, true)
    callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
}))

// ── Giới hạn kích thước body — chặn payload khổng lồ ────────────────────────
app.use(express.json({ limit: '100kb' }))

// Chờ MongoDB sẵn sàng trước khi bất kỳ API nào truy vấn dữ liệu.
app.use(async (_req, _res, next) => {
  try {
    await connectDB()
    next()
  } catch (error) {
    next(error)
  }
})

// ── Routes & Rate Limiting ───────────────────────────────────────────────────
app.use('/api', globalLimiter, apiRoutes)


app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

app.use((_req, res) => res.status(404).json({ message: 'Route not found' }))

app.use((err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message })
  }
  if (err.code === 11000) {
    return res.status(400).json({ message: err.message || 'Dữ liệu đã tồn tại.' })
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message })
  }
  console.error(err.stack)
  res.status(500).json({ message: err.message || 'Internal server error' })
})

if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}

export default app;