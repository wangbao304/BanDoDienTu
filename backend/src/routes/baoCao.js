import express from 'express'
import { protect, requireStaffOrAdmin } from '../middleware/auth.js'
import { getAll, getCuaToi, create, update, remove } from '../controllers/baoCaoController.js'

const router = express.Router()

router.use(protect, requireStaffOrAdmin)

router.get('/', getAll)

router.get('/cua-toi/:nhanVienId', getCuaToi)
router.post('/', create)
router.patch('/:id', update)
router.delete('/:id', remove)

export default router
