import HoaDon from '../models/HoaDon.js'
import { AppError } from '../utils/appError.js'

export async function getAll() {
  return HoaDon.find()
    .populate('don_hang_id')
    .populate('nhan_vien_id', 'chuc_vu')
}

export async function getById(id) {
  const item = await HoaDon.findById(id)
    .populate({ path: 'don_hang_id', populate: { path: 'chi_tiet.san_pham_id' } })
    .populate('nhan_vien_id', 'chuc_vu')
  if (!item) throw new AppError('Không tìm thấy hóa đơn', 404)
  return item
}

export async function create(body) {
  const maHoaDon = 'HD' + Date.now()
  return new HoaDon({ ...body, ma_hoa_don: maHoaDon }).save()
}

export async function updateTrangThai(id, trang_thai_tt) {
  const updated = await HoaDon.findByIdAndUpdate(
    id,
    { trang_thai_tt },
    { new: true, runValidators: true }
  )
  if (!updated) throw new AppError('Không tìm thấy hóa đơn', 404)
  return updated
}
