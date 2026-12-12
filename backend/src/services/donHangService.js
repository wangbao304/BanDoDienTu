import DonHang from '../models/DonHang.js'
import NguoiDung from '../models/NguoiDung.js'
import ThongBao from '../models/ThongBao.js'
import SanPham from '../models/SanPham.js'
import { kiemTraMa } from './khuyenMaiService.js'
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

// Phí ship giống giao diện: miễn phí từ 500.000đ
export const PHI_SHIP = 30000
export const MIEN_PHI_SHIP_TU = 500000

// Tính tiền ở server: giá lấy từ DB, mã giảm giá kiểm tra lại, không tin số tiền trình duyệt gửi lên
export async function tinhTien(chiTiet = [], maKhuyenMai) {
  if (!chiTiet.length) throw new AppError('Giỏ hàng trống', 400)

  const ids = chiTiet.map((ct) => ct.san_pham_id)
  const sanPhams = await SanPham.find({ _id: { $in: ids }, trang_thai: true })
  const byId = new Map(sanPhams.map((sp) => [String(sp._id), sp]))

  const chi_tiet = chiTiet.map(({ san_pham_id, so_luong }) => {
    const sp = byId.get(String(san_pham_id))
    if (!sp) throw new AppError('Sản phẩm không tồn tại hoặc đã ngừng bán', 400)
    if (sp.so_luong_ton < so_luong) throw new AppError(`"${sp.ten_san_pham}" không đủ hàng`, 400)
    return { san_pham_id: sp._id, so_luong, don_gia: sp.gia_ban }
  })

  const tong_tien = chi_tiet.reduce((sum, ct) => sum + ct.don_gia * ct.so_luong, 0)
  let giam_gia = 0
  if (maKhuyenMai) {
    const km = await kiemTraMa(maKhuyenMai)
    if (tong_tien < km.gia_tri_toi_thieu) throw new AppError('Đơn chưa đạt giá trị tối thiểu của mã giảm giá', 400)
    const giam = km.loai_giam === 'phan_tram' ? tong_tien * km.gia_tri_giam / 100 : km.gia_tri_giam
    giam_gia = Math.round(Math.min(giam, tong_tien))
  }
  const phiShip = tong_tien >= MIEN_PHI_SHIP_TU ? 0 : PHI_SHIP

  return { chi_tiet, tong_tien, giam_gia, tien_thanh_toan: tong_tien + phiShip - giam_gia }
}

// Tạo đơn (dùng chung cho COD/chuyển khoản và MoMo)
export async function taoDon(body, extra = {}) {
  const { nguoi_dung_id, chi_tiet, ma_khuyen_mai, ...rest } = body
  const tien = await tinhTien(chi_tiet, ma_khuyen_mai)
  const data = { ...rest, ...tien, ...extra, ma_don_hang: 'DH' + Date.now() }
  if (nguoi_dung_id) data.nguoi_dung_id = nguoi_dung_id
  return new DonHang(data).save()
}

export async function create(body) {
  const saved = await taoDon(body)
  await thongBaoDatHang(saved, body)
  return saved
}

// Gửi thông báo + email "đã đặt hàng" (COD gọi ngay, MoMo gọi khi đã trả tiền)
export async function thongBaoDatHang(donHang, khach = {}) {
  const populated = await DonHang.findById(donHang._id).populate('chi_tiet.san_pham_id', 'ten_san_pham')

  if (donHang.nguoi_dung_id) {
    await ThongBao.create({
      nguoi_dung_id: donHang.nguoi_dung_id,
      ...TRANG_THAI_MSG.cho_xac_nhan(donHang.ma_don_hang),
      loai: 'don_hang',
      lien_ket: '/tai-khoan?tab=donhang',
    }).catch(() => {})

    const user = await NguoiDung.findById(donHang.nguoi_dung_id).select('ho_ten email')
    if (user?.email) {
      sendOrderConfirmationEmail({ email: user.email, ho_ten: user.ho_ten, donHang: populated }).catch(() => {})
    }
  } else if (khach.email_khach) {
    sendOrderConfirmationEmail({
      email: khach.email_khach,
      ho_ten: khach.ten_khach || 'Quý khách',
      donHang: populated,
    }).catch(() => {})
  }
}

export async function updateTrangThai(id, { trang_thai, nhan_vien_id }) {
  const updated = await DonHang.findByIdAndUpdate(
    id,
    { trang_thai, nhan_vien_id },
    { new: true, runValidators: true }
  )
  if (!updated) throw new AppError('Không tìm thấy đơn hàng', 404)
  await thongBaoTrangThai(updated)
  return updated
}

// Khách chỉ được hủy đơn của mình khi shop chưa giao
export const CO_THE_HUY = ['cho_thanh_toan', 'cho_xac_nhan']

export async function huyDon(id, user) {
  const don = await DonHang.findById(id)
  if (!don) throw new AppError('Không tìm thấy đơn hàng', 404)
  if (String(don.nguoi_dung_id) !== String(user._id)) throw new AppError('Không có quyền hủy đơn này', 403)

  // Điều kiện trạng thái nằm trong câu update => nhân viên vừa chuyển "đang giao" thì không hủy được
  const updated = await DonHang.findOneAndUpdate(
    { _id: id, trang_thai: { $in: CO_THE_HUY } },
    { trang_thai: 'huy' },
    { new: true }
  )
  if (!updated) throw new AppError('Đơn đang giao hoặc đã xong, không thể hủy', 400)
  await thongBaoTrangThai(updated)
  return updated
}

// Gửi thông báo + email khi đơn đổi trạng thái
async function thongBaoTrangThai(donHang) {
  const { nguoi_dung_id, ma_don_hang, trang_thai } = donHang
  if (!nguoi_dung_id || !TRANG_THAI_MSG[trang_thai]) return

  await ThongBao.create({
    nguoi_dung_id,
    ...TRANG_THAI_MSG[trang_thai](ma_don_hang),
    loai: 'don_hang',
    lien_ket: '/tai-khoan?tab=donhang',
  }).catch(() => {})

  const user = await NguoiDung.findById(nguoi_dung_id).select('ho_ten email')
  if (user?.email) {
    sendOrderStatusEmail({ email: user.email, ho_ten: user.ho_ten, ma_don_hang, trang_thai }).catch(() => {})
  }
}
