import express from 'express'
import NhanVien from '../models/NhanVien.js'

const router = express.Router()

// GET /api/nhan-vien
router.get('/', async (req, res) => {
  try {
    const data = await NhanVien.find().populate('nguoi_dung_id', '-mat_khau')
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/nhan-vien/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await NhanVien.findById(req.params.id).populate('nguoi_dung_id', '-mat_khau')
    if (!item) return res.status(404).json({ message: 'Không tìm thấy nhân viên' })
    res.json(item)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/nhan-vien
router.post('/', async (req, res) => {
  try {
    const item = new NhanVien(req.body)
    const saved = await item.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/nhan-vien/:id
router.put('/:id', async (req, res) => {
  try {
    const updated = await NhanVien.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('nguoi_dung_id', '-mat_khau')
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy nhân viên' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/nhan-vien/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await NhanVien.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy nhân viên' })
    res.json({ message: 'Đã xóa nhân viên' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
