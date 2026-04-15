import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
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
app.use(express.json())

app.use('/api/posts', postRoutes)
app.use('/api/users', userRoutes)

// E-commerce routes
app.use('/api/nguoi-dung', nguoiDungRoutes)
app.use('/api/nhan-vien', nhanVienRoutes)
app.use('/api/danh-muc', danhMucRoutes)
app.use('/api/san-pham', sanPhamRoutes)
app.use('/api/gio-hang', gioHangRoutes)
app.use('/api/don-hang', donHangRoutes)
app.use('/api/khuyen-mai', khuyenMaiRoutes)
app.use('/api/danh-gia', danhGiaRoutes)
app.use('/api/hoa-don', hoaDonRoutes)
app.use('/api/momo', momoRoutes)
app.use('/api/admin-ai', adminAIRoutes)
app.use('/api/bao-cao', baoCaoRoutes)
app.use('/api/chatbot', chatbotRoutes)
app.use('/api/thong-bao', thongBaoRoutes)
app.use('/api/thong-ke', thongKeRoutes)

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

app.use((_req, res) => res.status(404).json({ message: 'Route not found' }))

app.use((err, _req, res, _next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Internal server error' })
})

// Local dev: chạy server bình thường
// Production (Vercel): export app để dùng như serverless function
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}

export default app