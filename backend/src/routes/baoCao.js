import express from 'express'
import BaoCao from '../models/BaoCao.js'

const router = express.Router()

// GET /api/bao-cao  (admin xem tất cả)
router.get('/', async (req, res) => {
  try {
    const filter = {}
    if (req.query.trang_thai) filter.trang_thai = req.query.trang_thai
    if (req.query.loai) filter.loai = req.query.loai
    if (req.query.muc_do) filter.muc_do = req.query.muc_do
    if (req.query.nhan_vien_id) filter.nhan_vien_id = req.query.nhan_vien_id

    const data = await BaoCao.find(filter)
      .populate('nhan_vien_id', 'ho_ten email')
      .sort({ createdAt: -1 })
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/bao-cao/cua-toi/:nhanVienId  (nhân viên xem báo cáo của mình)
router.get('/cua-toi/:nhanVienId', async (req, res) => {
  try {
    const data = await BaoCao.find({ nhan_vien_id: req.params.nhanVienId })
      .sort({ createdAt: -1 })
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/bao-cao  (nhân viên gửi báo cáo)
router.post('/', async (req, res) => {
  try {
    const item = new BaoCao(req.body)
    const saved = await item.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PATCH /api/bao-cao/:id  (admin cập nhật trạng thái / phản hồi)
router.patch('/:id', async (req, res) => {
  try {
    const updated = await BaoCao.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy báo cáo' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/bao-cao/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await BaoCao.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy báo cáo' })
    res.json({ message: 'Đã xóa báo cáo' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
