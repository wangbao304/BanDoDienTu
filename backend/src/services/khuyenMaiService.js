import KhuyenMai from '../models/KhuyenMai.js'
import { AppError } from '../utils/appError.js'

export async function getAll() {
  return KhuyenMai.find().populate('nguoi_tao_id', 'chuc_vu')
}

export async function kiemTraMa(ma) {
  const now = new Date()
  const item = await KhuyenMai.findOne({
    ma_khuyen_mai: ma.toUpperCase(),
    trang_thai: true,
    ngay_bat_dau: { $lte: now },
    ngay_ket_thuc: { $gte: now },
  })
  if (!item) throw new AppError('Mã khuyến mãi không hợp lệ hoặc đã hết hạn', 404)
  return item
}

export async function getById(id) {
  const item = await KhuyenMai.findById(id)
  if (!item) throw new AppError('Không tìm thấy khuyến mãi', 404)
  return item
}

export async function create(body) {
  return new KhuyenMai(body).save()
}

export async function update(id, body) {
  const updated = await KhuyenMai.findByIdAndUpdate(id, body, {
    new: true,
    runValidators: true,
  })
  if (!updated) throw new AppError('Không tìm thấy khuyến mãi', 404)
  return updated
}

export async function remove(id) {
  const deleted = await KhuyenMai.findByIdAndDelete(id)
  if (!deleted) throw new AppError('Không tìm thấy khuyến mãi', 404)
  return { message: 'Đã xóa khuyến mãi' }
}
