import express from 'express'
import SanPham from '../models/SanPham.js'

const router = express.Router()

// GET /api/san-pham?search=&danh_muc=&trang_thai=
router.get('/', async (req, res) => {
  try {
    const filter = {}
    if (req.query.search) filter.$text = { $search: req.query.search }
    if (req.query.danh_muc) filter.danh_muc_id = req.query.danh_muc
    if (req.query.trang_thai !== undefined) filter.trang_thai = req.query.trang_thai === 'true'

    const data = await SanPham.find(filter)
      .populate('danh_muc_id', 'ten_danh_muc')
      .populate('nguoi_tao_id', 'chuc_vu')
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/san-pham/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await SanPham.findById(req.params.id)
      .populate('danh_muc_id', 'ten_danh_muc')
      .populate('nguoi_tao_id', 'chuc_vu')
    if (!item) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
    res.json(item)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/san-pham
router.post('/', async (req, res) => {
  try {
    const item = new SanPham(req.body)
    const saved = await item.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/san-pham/:id
router.put('/:id', async (req, res) => {
  try {
    const updated = await SanPham.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/san-pham/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await SanPham.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
    res.json({ message: 'Đã xóa sản phẩm' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
