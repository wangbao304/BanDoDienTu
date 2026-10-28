import express from 'express'
import { getById, create, themSanPham, xoaSanPham, remove } from '../controllers/gioHangController.js'

const router = express.Router()

router.get('/:id', getById)
router.post('/', create)
router.post('/:id/them', themSanPham)
router.delete('/:id/xoa/:san_pham_id', xoaSanPham)
router.delete('/:id', remove)

export default router
