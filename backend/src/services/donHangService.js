import DonHang from '../models/DonHang.js'
import NguoiDung from '../models/NguoiDung.js'
import ThongBao from '../models/ThongBao.js'
import { sendOrderConfirmationEmail, sendOrderStatusEmail } from '../utils/emailService.js'
import { AppError } from '../utils/appError.js'

const TRANG_THAI_MSG = {
  cho_xac_nhan: (ma) => ({ tieu_de: '📦 Đơn hàng đã được đặt', noi_dung: `Đơn hàng ${ma} đã được đặt thành công. Chúng tôi sẽ xác nhận sớm nhất.` }),
  dang_giao: (ma) => ({ tieu_de: '🚚 Đơn hàng đang được giao', noi_dung: `Đơn hàng ${ma} đang trên đường giao đến bạn.` }),
  da_giao: (ma) => ({ tieu_de: '✅ Đơn hàng đã giao thành công', noi_dung: `Đơn hàng ${ma} đã được giao. Cảm ơn bạn đã mua sắm tại TechParts!` }),
  huy: (ma) => ({ tieu_de: '❌ Đơn hàng đã bị hủy', noi_dung: `Đơn hàng ${ma} đã được hủy.` }),
}

export async function getAll(query, currentUser) {
  const filter = {}
  if (currentUser && currentUser.vai_tro !== 'admin' && currentUser.vai_tro !== 'staff' && currentUser.vai_tro !== 'nhan_vien') {
    // Khách hàng thông thường chỉ được xem đơn hàng của mình
    filter.nguoi_dung_id = currentUser._id
  } else if (query.nguoi_dung_id) {
    filter.nguoi_dung_id = query.nguoi_dung_id
  }
  if (query.trang_thai) filter.trang_thai = query.trang_thai

  return DonHang.find(filter)
    .populate('nguoi_dung_id', 'ho_ten email')
    .populate('nhan_vien_id', 'chuc_vu')
    .populate('chi_tiet.san_pham_id', 'ten_san_pham ma_san_pham')
    .sort({ createdAt: -1 })
}


export async function getById(id) {
  const item = await DonHang.findById(id)
    .populate('nguoi_dung_id', 'ho_ten email so_dien_thoai')
    .populate('nhan_vien_id', 'chuc_vu')
    .populate('chi_tiet.san_pham_id')
  if (!item) throw new AppError('Không tìm thấy đơn hàng', 404)
  return item
}

export async function create(body) {
  const maDonHang = 'DH' + Date.now()
  const { nguoi_dung_id, ...rest } = body
  const data = { ...rest, ma_don_hang: maDonHang }
  if (nguoi_dung_id) data.nguoi_dung_id = nguoi_dung_id
  const saved = await new DonHang(data).save()

  const populated = await DonHang.findById(saved._id).populate('chi_tiet.san_pham_id', 'ten_san_pham')

  if (nguoi_dung_id) {
    const msg = TRANG_THAI_MSG.cho_xac_nhan(maDonHang)
    await ThongBao.create({
      nguoi_dung_id,
      ...msg,
      loai: 'don_hang',
      lien_ket: '/tai-khoan?tab=donhang',
    }).catch(() => {})

    const user = await NguoiDung.findById(nguoi_dung_id).select('ho_ten email')
    if (user?.email) {
      sendOrderConfirmationEmail({
        email: user.email,
        ho_ten: user.ho_ten,
        donHang: populated,
      }).catch(() => {})
    }
  } else if (body.email_khach) {
    sendOrderConfirmationEmail({
      email: body.email_khach,
      ho_ten: body.ten_khach || 'Quý khách',
      donHang: populated,
    }).catch(() => {})
  }

  return saved
}

export async function updateTrangThai(id, { trang_thai, nhan_vien_id }) {
  const updated = await DonHang.findByIdAndUpdate(
    id,
    { trang_thai, nhan_vien_id },
    { new: true, runValidators: true }
  )
  if (!updated) throw new AppError('Không tìm thấy đơn hàng', 404)

  if (updated.nguoi_dung_id && TRANG_THAI_MSG[trang_thai]) {
    const msg = TRANG_THAI_MSG[trang_thai](updated.ma_don_hang)
    await ThongBao.create({
      nguoi_dung_id: updated.nguoi_dung_id,
      ...msg,
      loai: 'don_hang',
      lien_ket: '/tai-khoan?tab=donhang',
    }).catch(() => {})

    const user = await NguoiDung.findById(updated.nguoi_dung_id).select('ho_ten email')
    if (user?.email) {
      sendOrderStatusEmail({
        email: user.email,
        ho_ten: user.ho_ten,
        ma_don_hang: updated.ma_don_hang,
        trang_thai,
      }).catch(() => {})
    }
  }

  return updated
}
