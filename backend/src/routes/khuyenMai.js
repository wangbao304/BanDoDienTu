import express from 'express'
import { protect, requireAdmin } from '../middleware/auth.js'
import { getAll, kiemTraMa, getById, create, update, remove } from '../controllers/khuyenMaiController.js'

const router = express.Router()

router.get('/', getAll)
router.get('/kiem-tra/:ma', kiemTraMa)
router.get('/:id', getById)
router.post('/', protect, requireAdmin, create)
router.put('/:id', protect, requireAdmin, update)
router.delete('/:id', protect, requireAdmin, remove)

export default router

