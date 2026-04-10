import express from 'express'
import KhuyenMai from '../models/KhuyenMai.js'

const router = express.Router()

// GET /api/khuyen-mai
router.get('/', async (req, res) => {
  try {
    const data = await KhuyenMai.find().populate('nguoi_tao_id', 'chuc_vu')
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/khuyen-mai/kiem-tra/:ma - Kiểm tra mã coupon còn hiệu lực
router.get('/kiem-tra/:ma', async (req, res) => {
  try {
    const now = new Date()
    const item = await KhuyenMai.findOne({
      ma_khuyen_mai: req.params.ma.toUpperCase(),
      trang_thai: true,
      ngay_bat_dau: { $lte: now },
      ngay_ket_thuc: { $gte: now },
    })
    if (!item) return res.status(404).json({ message: 'Mã khuyến mãi không hợp lệ hoặc đã hết hạn' })
    res.json(item)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/khuyen-mai/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await KhuyenMai.findById(req.params.id)
    if (!item) return res.status(404).json({ message: 'Không tìm thấy khuyến mãi' })
    res.json(item)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/khuyen-mai
router.post('/', async (req, res) => {
  try {
    const item = new KhuyenMai(req.body)
    const saved = await item.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/khuyen-mai/:id
router.put('/:id', async (req, res) => {
  try {
    const updated = await KhuyenMai.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy khuyến mãi' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/khuyen-mai/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await KhuyenMai.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy khuyến mãi' })
    res.json({ message: 'Đã xóa khuyến mãi' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
