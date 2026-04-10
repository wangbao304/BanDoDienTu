import express from 'express'
import DanhMuc from '../models/DanhMuc.js'

const router = express.Router()

// GET /api/danh-muc
router.get('/', async (req, res) => {
  try {
    const data = await DanhMuc.find()
      .populate('danh_muc_cha_id', 'ten_danh_muc')
      .populate('nguoi_quan_ly_id', 'chuc_vu')
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/danh-muc/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await DanhMuc.findById(req.params.id)
      .populate('danh_muc_cha_id', 'ten_danh_muc')
      .populate('nguoi_quan_ly_id', 'chuc_vu')
    if (!item) return res.status(404).json({ message: 'Không tìm thấy danh mục' })
    res.json(item)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/danh-muc
router.post('/', async (req, res) => {
  try {
    const item = new DanhMuc(req.body)
    const saved = await item.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/danh-muc/:id
router.put('/:id', async (req, res) => {
  try {
    const updated = await DanhMuc.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy danh mục' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/danh-muc/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await DanhMuc.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy danh mục' })
    res.json({ message: 'Đã xóa danh mục' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
