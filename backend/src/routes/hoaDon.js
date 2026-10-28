import express from 'express'
import { protect, requireStaffOrAdmin } from '../middleware/auth.js'
import { getAll, getById, create, updateTrangThai } from '../controllers/hoaDonController.js'

const router = express.Router()

router.use(protect, requireStaffOrAdmin)

router.get('/', getAll)

router.get('/:id', getById)
router.post('/', create)
router.put('/:id/trang-thai', updateTrangThai)

export default router
