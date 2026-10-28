import express from 'express'
import {
  authLimiter,
  forgotPasswordLimiter,
  chatbotLimiter,
  orderLimiter,
} from '../middleware/rateLimiter.js'

import postRoutes from './posts.js'
import nguoiDungRoutes from './nguoiDung.js'
import nhanVienRoutes from './nhanVien.js'
import danhMucRoutes from './danhMuc.js'
import sanPhamRoutes from './sanPham.js'
import gioHangRoutes from './gioHang.js'
import donHangRoutes from './donHang.js'
import khuyenMaiRoutes from './khuyenMai.js'
import danhGiaRoutes from './danhGia.js'
import hoaDonRoutes from './hoaDon.js'
import momoRoutes from './momo.js'
import adminAIRoutes from './adminAI.js'
import baoCaoRoutes from './baoCao.js'
import chatbotRoutes from './chatbot.js'
import thongBaoRoutes from './thongBao.js'
import thongKeRoutes from './thongKe.js'

const router = express.Router()

// ── Auth routes & Rate Limiting ───────────────────────────────────────────────
router.use('/nguoi-dung/dang-nhap', authLimiter)
router.use('/nguoi-dung/quen-mat-khau', forgotPasswordLimiter)
router.use('/nguoi-dung', nguoiDungRoutes)

// ── E-Commerce & Management routes ────────────────────────────────────────────
router.use('/posts', postRoutes)
router.use('/nhan-vien', nhanVienRoutes)
router.use('/danh-muc', danhMucRoutes)
router.use('/san-pham', sanPhamRoutes)
router.use('/gio-hang', gioHangRoutes)
router.use('/don-hang', orderLimiter, donHangRoutes)
router.use('/khuyen-mai', khuyenMaiRoutes)
router.use('/danh-gia', danhGiaRoutes)
router.use('/hoa-don', hoaDonRoutes)
router.use('/momo', momoRoutes)
router.use('/admin-ai', adminAIRoutes)
router.use('/bao-cao', baoCaoRoutes)
router.use('/chatbot', chatbotLimiter, chatbotRoutes)
router.use('/thong-bao', thongBaoRoutes)
router.use('/thong-ke', thongKeRoutes)

export default router
