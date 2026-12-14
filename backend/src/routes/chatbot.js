import express from 'express'
import { chatbotLimiter } from '../middleware/rateLimiter.js'
import { optionalAuth, protect, requireAdmin } from '../middleware/auth.js'
import { chat, nhatKy, dsHoanTien, xuLyHoanTien } from '../controllers/chatbotController.js'

const router = express.Router()

router.post('/', chatbotLimiter, optionalAuth, chat) // khách chưa đăng nhập vẫn chat được, chỉ không tra được đơn
router.get('/nhat-ky', protect, requireAdmin, nhatKy)
router.get('/hoan-tien', protect, requireAdmin, dsHoanTien)
router.patch('/hoan-tien/:id', protect, requireAdmin, xuLyHoanTien)

export default router
