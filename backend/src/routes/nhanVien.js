import express from 'express'
import { protect, requireAdmin } from '../middleware/auth.js'
import { getAll, getById, create, update, remove } from '../controllers/nhanVienController.js'

const router = express.Router()

router.use(protect, requireAdmin)

router.get('/', getAll)

router.get('/:id', getById)
router.post('/', create)
router.put('/:id', update)
router.delete('/:id', remove)

export default router
