import KhuyenMai from '../models/KhuyenMai.js'
import { AppError } from '../utils/appError.js'
import { crudService } from '../utils/crud.js'

export const { getById, create, update, remove } = crudService(KhuyenMai, { name: 'khuyến mãi' })

export const getAll = () => KhuyenMai.find().populate('nguoi_tao_id', 'chuc_vu')

// Kiểm tra mã còn hiệu lực (đang bật và nằm trong khoảng ngày áp dụng)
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
