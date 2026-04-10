import express from 'express'
import GioHang from '../models/GioHang.js'

const router = express.Router()

// GET /api/gio-hang/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await GioHang.findById(req.params.id).populate('chi_tiet.san_pham_id')
    if (!item) return res.status(404).json({ message: 'Không tìm thấy giỏ hàng' })
    res.json(item)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/gio-hang - Tạo giỏ hàng mới
router.post('/', async (req, res) => {
  try {
    const cart = new GioHang({ session_id: req.body.session_id, nguoi_dung_id: req.body.nguoi_dung_id, chi_tiet: [] })
    const saved = await cart.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// POST /api/gio-hang/:id/them - Thêm sản phẩm vào giỏ
router.post('/:id/them', async (req, res) => {
  try {
    const cart = await GioHang.findById(req.params.id)
    if (!cart) return res.status(404).json({ message: 'Không tìm thấy giỏ hàng' })

    const { san_pham_id, so_luong, don_gia } = req.body
    const existing = cart.chi_tiet.find(ct => ct.san_pham_id.toString() === san_pham_id)
    if (existing) {
      existing.so_luong += so_luong
    } else {
      cart.chi_tiet.push({ san_pham_id, so_luong, don_gia })
    }

    await cart.save()
    res.json(cart)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/gio-hang/:id/xoa/:san_pham_id - Xóa sản phẩm khỏi giỏ
router.delete('/:id/xoa/:san_pham_id', async (req, res) => {
  try {
    const cart = await GioHang.findById(req.params.id)
    if (!cart) return res.status(404).json({ message: 'Không tìm thấy giỏ hàng' })

    cart.chi_tiet = cart.chi_tiet.filter(ct => ct.san_pham_id.toString() !== req.params.san_pham_id)
    await cart.save()
    res.json(cart)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// DELETE /api/gio-hang/:id - Xóa giỏ hàng
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await GioHang.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy giỏ hàng' })
    res.json({ message: 'Đã xóa giỏ hàng' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
