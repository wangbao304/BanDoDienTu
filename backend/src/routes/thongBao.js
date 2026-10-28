import express from 'express'
import { protect } from '../middleware/auth.js'
import { getMine, markRead, markAllRead } from '../controllers/thongBaoController.js'

const router = express.Router()

router.get('/', protect, getMine)
router.put('/doc-tat-ca', protect, markAllRead)
router.put('/:id/doc', protect, markRead)

export default router
