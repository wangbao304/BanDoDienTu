import express from 'express'
import DonHang from '../models/DonHang.js'
import NguoiDung from '../models/NguoiDung.js'
import ThongBao from '../models/ThongBao.js'
import { sendOrderConfirmationEmail, sendOrderStatusEmail } from '../utils/emailService.js'

const router = express.Router()

const TRANG_THAI_MSG = {
  cho_xac_nhan: (ma) => ({ tieu_de: '📦 Đơn hàng đã được đặt', noi_dung: `Đơn hàng ${ma} đã được đặt thành công. Chúng tôi sẽ xác nhận sớm nhất.` }),
  dang_giao:    (ma) => ({ tieu_de: '🚚 Đơn hàng đang được giao', noi_dung: `Đơn hàng ${ma} đang trên đường giao đến bạn.` }),
  da_giao:      (ma) => ({ tieu_de: '✅ Đơn hàng đã giao thành công', noi_dung: `Đơn hàng ${ma} đã được giao. Cảm ơn bạn đã mua sắm tại TechParts!` }),
  huy:          (ma) => ({ tieu_de: '❌ Đơn hàng đã bị hủy', noi_dung: `Đơn hàng ${ma} đã được hủy.` }),
}

// GET /api/don-hang
router.get('/', async (req, res) => {
  try {
    const filter = {}
    if (req.query.nguoi_dung_id) filter.nguoi_dung_id = req.query.nguoi_dung_id
    if (req.query.trang_thai) filter.trang_thai = req.query.trang_thai

    const data = await DonHang.find(filter)
      .populate('nguoi_dung_id', 'ho_ten email')
      .populate('nhan_vien_id', 'chuc_vu')
      .populate('chi_tiet.san_pham_id', 'ten_san_pham ma_san_pham')
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/don-hang/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await DonHang.findById(req.params.id)
      .populate('nguoi_dung_id', 'ho_ten email so_dien_thoai')
      .populate('nhan_vien_id', 'chuc_vu')
      .populate('chi_tiet.san_pham_id')
    if (!item) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' })
    res.json(item)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/don-hang
router.post('/', async (req, res) => {
  try {
    const maDonHang = 'DH' + Date.now()
    const { nguoi_dung_id, ...rest } = req.body
    const data = { ...rest, ma_don_hang: maDonHang }
    if (nguoi_dung_id) data.nguoi_dung_id = nguoi_dung_id
    const item = new DonHang(data)
    const saved = await item.save()

    // Populate chi tiết sản phẩm để gửi email
    const populated = await DonHang.findById(saved._id).populate('chi_tiet.san_pham_id', 'ten_san_pham')

    // Thông báo trong app + email xác nhận đặt hàng
    if (nguoi_dung_id) {
      const msg = TRANG_THAI_MSG['cho_xac_nhan'](maDonHang)
      await ThongBao.create({
        nguoi_dung_id,
        ...msg,
        loai: 'don_hang',
        lien_ket: '/tai-khoan?tab=donhang',
      }).catch(() => {})

      // Gửi email xác nhận
      const user = await NguoiDung.findById(nguoi_dung_id).select('ho_ten email')
      if (user?.email) {
        sendOrderConfirmationEmail({
          email: user.email,
          ho_ten: user.ho_ten,
          donHang: populated,
        }).catch(() => {})
      }
    } else if (req.body.email_khach) {
      // Khách vãng lai có để lại email
      sendOrderConfirmationEmail({
        email: req.body.email_khach,
        ho_ten: req.body.ten_khach || 'Quý khách',
        donHang: populated,
      }).catch(() => {})
    }

    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/don-hang/:id/trang-thai
router.put('/:id/trang-thai', async (req, res) => {
  try {
    const updated = await DonHang.findByIdAndUpdate(
      req.params.id,
      { trang_thai: req.body.trang_thai, nhan_vien_id: req.body.nhan_vien_id },
      { new: true, runValidators: true }
    )
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' })

    const newStatus = req.body.trang_thai

    // Thông báo trong app + email cập nhật trạng thái
    if (updated.nguoi_dung_id && TRANG_THAI_MSG[newStatus]) {
      const msg = TRANG_THAI_MSG[newStatus](updated.ma_don_hang)
      await ThongBao.create({
        nguoi_dung_id: updated.nguoi_dung_id,
        ...msg,
        loai: 'don_hang',
        lien_ket: '/tai-khoan?tab=donhang',
      }).catch(() => {})

      // Gửi email trạng thái
      const user = await NguoiDung.findById(updated.nguoi_dung_id).select('ho_ten email')
      if (user?.email) {
        sendOrderStatusEmail({
          email: user.email,
          ho_ten: user.ho_ten,
          ma_don_hang: updated.ma_don_hang,
          trang_thai: newStatus,
        }).catch(() => {})
      }
    }

    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

export default router
