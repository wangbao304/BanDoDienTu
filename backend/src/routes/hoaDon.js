import express from 'express'
import HoaDon from '../models/HoaDon.js'

const router = express.Router()

// GET /api/hoa-don
router.get('/', async (req, res) => {
  try {
    const data = await HoaDon.find()
      .populate('don_hang_id')
      .populate('nhan_vien_id', 'chuc_vu')
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/hoa-don/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await HoaDon.findById(req.params.id)
      .populate({ path: 'don_hang_id', populate: { path: 'chi_tiet.san_pham_id' } })
      .populate('nhan_vien_id', 'chuc_vu')
    if (!item) return res.status(404).json({ message: 'Không tìm thấy hóa đơn' })
    res.json(item)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/hoa-don
router.post('/', async (req, res) => {
  try {
    const maHoaDon = 'HD' + Date.now()
    const item = new HoaDon({ ...req.body, ma_hoa_don: maHoaDon })
    const saved = await item.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/hoa-don/:id/trang-thai
router.put('/:id/trang-thai', async (req, res) => {
  try {
    const updated = await HoaDon.findByIdAndUpdate(
      req.params.id,
      { trang_thai_tt: req.body.trang_thai_tt },
      { new: true, runValidators: true }
    )
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy hóa đơn' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

export default router
