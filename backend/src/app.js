import express from 'express'
import helmet from 'helmet'
import { connectDB } from './config/db.js'
import { corsMiddleware } from './config/cors.js'
import { globalLimiter } from './middleware/rateLimiter.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import apiRoutes from './routes/index.js'

// Cấu hình Express: middleware chạy theo đúng thứ tự khai báo
const app = express()

// Hỗ trợ reverse proxy (Vercel, Nginx, Cloudflare) để rate-limiter nhận đúng IP client
app.set('trust proxy', 1)

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // cho phép load ảnh từ CDN
}))
app.use(corsMiddleware)
app.use(express.json({ limit: '100kb' })) // chặn payload khổng lồ

// Chờ MongoDB sẵn sàng trước khi bất kỳ API nào truy vấn dữ liệu.
app.use(async (_req, _res, next) => {
  try {
    await connectDB()
    next()
  } catch (error) {
    next(error)
  }
})

app.use('/api', globalLimiter, apiRoutes)
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

app.use(notFound)
app.use(errorHandler)

export default app
