import cors from 'cors'

// Domain được gọi API: lấy từ ALLOWED_ORIGINS (cách nhau bởi dấu phẩy) + mọi preview *.vercel.app
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const isAllowedOrigin = (origin) => {
  if (!origin) return true // request không từ trình duyệt (curl, server-to-server, MoMo IPN)
  if (allowedOrigins.includes(origin)) return true
  try {
    const { hostname } = new URL(origin)
    return hostname === 'vercel.app' || hostname.endsWith('.vercel.app')
  } catch {
    return false
  }
}

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) return callback(null, true)
    callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
})
