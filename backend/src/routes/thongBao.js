import express from 'express'
import ThongBao from '../models/ThongBao.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// GET /api/thong-bao — lấy thông báo của user đang đăng nhập
router.get('/', protect, async (req, res) => {
  try {
    const data = await ThongBao.find({ nguoi_dung_id: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PUT /api/thong-bao/:id/doc — đánh dấu đã đọc
router.put('/:id/doc', protect, async (req, res) => {
  try {
    const updated = await ThongBao.findOneAndUpdate(
      { _id: req.params.id, nguoi_dung_id: req.user._id },
      { da_doc: true },
      { new: true }
    )
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy thông báo' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/thong-bao/doc-tat-ca — đánh dấu tất cả đã đọc
router.put('/doc-tat-ca', protect, async (req, res) => {
  try {
    await ThongBao.updateMany({ nguoi_dung_id: req.user._id, da_doc: false }, { da_doc: true })
    res.json({ message: 'Đã đánh dấu tất cả là đã đọc' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
