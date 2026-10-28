import express from 'express'
import { protect, protectSelf } from '../middleware/auth.js'
import {
  dangNhap,
  dangKy,
  quenMatKhau,
  datLaiMatKhau,
  getMe,
  getById,
  updateById,
  doiMatKhau,
  getAll,
  remove,
} from '../controllers/nguoiDungController.js'

const router = express.Router()

router.post('/dang-nhap', dangNhap)
router.post('/', dangKy)
router.post('/quen-mat-khau', quenMatKhau)
router.post('/dat-lai-mat-khau', datLaiMatKhau)

router.get('/me', protect, getMe)
router.get('/:id', protect, protectSelf, getById)
router.put('/:id', protect, protectSelf, updateById)
router.put('/:id/doi-mat-khau', protect, protectSelf, doiMatKhau)
router.get('/', protect, getAll)
router.delete('/:id', protect, remove)

export default router
