import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { connectDB } from './src/config/db.js'
import postRoutes from './src/routes/posts.js'
import userRoutes from './src/routes/users.js'
import nguoiDungRoutes from './src/routes/nguoiDung.js'
import nhanVienRoutes from './src/routes/nhanVien.js'
import danhMucRoutes from './src/routes/danhMuc.js'
import sanPhamRoutes from './src/routes/sanPham.js'
import gioHangRoutes from './src/routes/gioHang.js'
import donHangRoutes from './src/routes/donHang.js'
import khuyenMaiRoutes from './src/routes/khuyenMai.js'
import danhGiaRoutes from './src/routes/danhGia.js'
import hoaDonRoutes from './src/routes/hoaDon.js'
import momoRoutes from './src/routes/momo.js'
import baoCaoRoutes from './src/routes/baoCao.js'
import adminAIRoutes from './src/routes/adminAI.js'
import chatbotRoutes from './src/routes/chatbot.js'
import thongBaoRoutes from './src/routes/thongBao.js'
import thongKeRoutes from './src/routes/thongKe.js'

const app = express()

connectDB()

// ── Bảo mật HTTP headers ─────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // cho phép load ảnh từ CDN
}))

// ── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3000']

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
}))

// ── Giới hạn kích thước body — chặn payload khổng lồ ────────────────────────
app.use(express.json({ limit: '100kb' }))

// ── Rate Limiters ─────────────────────────────────────────────────────────────

// 1. Giới hạn toàn cục: 200 req / 15 phút / IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Quá nhiều yêu cầu. Vui lòng thử lại sau.' },
})

// 2. Đăng nhập / đăng ký: 10 lần / 15 phút / IP (chặn brute-force + CPU abuse)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau 15 phút.' },
})

// 3. Quên mật khẩu: 5 lần / 15 phút / IP (chặn spam email)
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Quá nhiều yêu cầu đặt lại mật khẩu. Vui lòng thử lại sau.' },
})

// 4. Chatbot AI: 20 tin / 15 phút / IP (bảo vệ Groq API quota)
const chatbotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Bạn đã gửi quá nhiều tin nhắn. Vui lòng thử lại sau.' },
})

// 5. Đặt hàng: 30 lần / 15 phút / IP (chặn spam đơn hàng)
const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Quá nhiều yêu cầu. Vui lòng thử lại sau.' },
})

// Áp dụng giới hạn toàn cục cho tất cả /api/*
app.use('/api/', globalLimiter)

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/posts', postRoutes)
app.use('/api/users', userRoutes)

// Auth — rate limit chặt hơn cho các endpoint nhạy cảm
app.use('/api/nguoi-dung/dang-nhap',      authLimiter)
app.use('/api/nguoi-dung/quen-mat-khau',  forgotPasswordLimiter)
app.use('/api/nguoi-dung',                nguoiDungRoutes)

// E-commerce routes
app.use('/api/nhan-vien',   nhanVienRoutes)
app.use('/api/danh-muc',    danhMucRoutes)
app.use('/api/san-pham',    sanPhamRoutes)
app.use('/api/gio-hang',    gioHangRoutes)
app.use('/api/don-hang',    orderLimiter, donHangRoutes)
app.use('/api/khuyen-mai',  khuyenMaiRoutes)
app.use('/api/danh-gia',    danhGiaRoutes)
app.use('/api/hoa-don',     hoaDonRoutes)
app.use('/api/momo',        momoRoutes)
app.use('/api/admin-ai',    adminAIRoutes)
app.use('/api/bao-cao',     baoCaoRoutes)
app.use('/api/chatbot',     chatbotLimiter, chatbotRoutes)
app.use('/api/thong-bao',   thongBaoRoutes)
app.use('/api/thong-ke',    thongKeRoutes)

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

app.use((_req, res) => res.status(404).json({ message: 'Route not found' }))

app.use((err, _req, res, _next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Internal server error' })
})

if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}

export default app
