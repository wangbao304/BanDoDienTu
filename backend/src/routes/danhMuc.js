import express from 'express'
import { protect, requireStaffOrAdmin } from '../middleware/auth.js'
import { getAll, getById, create, update, remove } from '../controllers/danhMucController.js'

const router = express.Router()

router.get('/', getAll)
router.get('/:id', getById)
router.post('/', protect, requireStaffOrAdmin, create)
router.put('/:id', protect, requireStaffOrAdmin, update)
router.delete('/:id', protect, requireStaffOrAdmin, remove)

export default router

