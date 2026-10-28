import express from 'express'
import { protect, requireAdmin, requireStaffOrAdmin } from '../middleware/auth.js'
import { getAll, create, traLoi, duyet, remove } from '../controllers/danhGiaController.js'

const router = express.Router()

router.get('/', getAll)
router.post('/', protect, create)
router.put('/:id/tra-loi', protect, requireStaffOrAdmin, traLoi)
router.put('/:id/duyet', protect, requireStaffOrAdmin, duyet)
router.delete('/:id', protect, requireAdmin, remove)

export default router

