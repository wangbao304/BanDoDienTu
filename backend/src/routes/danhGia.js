import express from 'express'
import DanhGia from '../models/DanhGia.js'
import ThongBao from '../models/ThongBao.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// GET /api/danh-gia?san_pham_id=&da_duyet=
router.get('/', async (req, res) => {
  try {
    const filter = {}
    if (req.query.san_pham_id) filter.san_pham_id = req.query.san_pham_id
    if (req.query.da_duyet !== undefined) filter.da_duyet = req.query.da_duyet === 'true'

    const data = await DanhGia.find(filter)
      .populate('nguoi_dung_id', 'ho_ten email')
      .populate('san_pham_id', 'ten_san_pham hinh_anh ma_san_pham')
      .sort({ createdAt: -1 })
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/danh-gia — chỉ khách hàng đã đăng nhập
router.post('/', protect, async (req, res) => {
  try {
    const { san_pham_id, diem_danh_gia, noi_dung } = req.body
    const item = new DanhGia({
      nguoi_dung_id: req.user._id,
      san_pham_id,
      diem_danh_gia,
      noi_dung,
    })
    const saved = await item.save()
    const populated = await saved.populate('nguoi_dung_id', 'ho_ten email')
    res.status(201).json(populated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/danh-gia/:id/tra-loi — nhân viên hoặc admin trả lời
router.put('/:id/tra-loi', async (req, res) => {
  try {
    const { tra_loi, nguoi_tra_loi } = req.body
    const updated = await DanhGia.findByIdAndUpdate(
      req.params.id,
      { tra_loi, nguoi_tra_loi, thoi_gian_tra_loi: new Date() },
      { new: true }
    )
      .populate('nguoi_dung_id', 'ho_ten email')
      .populate('san_pham_id', 'ten_san_pham hinh_anh ma_san_pham')
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy đánh giá' })

    // Gửi thông báo cho khách hàng
    if (updated.nguoi_dung_id?._id) {
      await ThongBao.create({
        nguoi_dung_id: updated.nguoi_dung_id._id,
        tieu_de: '💬 Đánh giá của bạn có phản hồi mới',
        noi_dung: `${nguoi_tra_loi || 'Cửa hàng'} vừa trả lời đánh giá của bạn về sản phẩm "${updated.san_pham_id?.ten_san_pham || ''}"`,
        loai: 'danh_gia',
        lien_ket: `/san-pham/${updated.san_pham_id?._id}`,
      }).catch(() => {})
    }

    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/danh-gia/:id/duyet
router.put('/:id/duyet', async (req, res) => {
  try {
    const updated = await DanhGia.findByIdAndUpdate(
      req.params.id,
      { da_duyet: req.body.da_duyet ?? true },
      { new: true }
    )
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy đánh giá' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/danh-gia/:id — chỉ admin (frontend kiểm soát)
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await DanhGia.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy đánh giá' })
    res.json({ message: 'Đã xóa đánh giá' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
