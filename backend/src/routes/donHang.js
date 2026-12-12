import express from 'express'
import { protect, requireStaffOrAdmin } from '../middleware/auth.js'
import { getAll, getById, create, updateTrangThai, huyDon } from '../controllers/donHangController.js'

const router = express.Router()

router.get('/', protect, getAll)
router.get('/:id', getById)
router.post('/', create)
router.put('/:id/huy', protect, huyDon)
router.put('/:id/trang-thai', protect, requireStaffOrAdmin, updateTrangThai)

export default router

