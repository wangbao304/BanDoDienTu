import SanPham from '../models/SanPham.js'
import { AppError } from '../utils/appError.js'

export async function getAll(query) {
  const filter = {}
  if (query.search) filter.$text = { $search: query.search }
  if (query.danh_muc) filter.danh_muc_id = query.danh_muc
  if (query.trang_thai !== undefined) filter.trang_thai = query.trang_thai === 'true'

  return SanPham.find(filter)
    .populate('danh_muc_id', 'ten_danh_muc')
    .populate('nguoi_tao_id', 'chuc_vu')
}

export async function getById(id) {
  const item = await SanPham.findById(id)
    .populate('danh_muc_id', 'ten_danh_muc')
    .populate('nguoi_tao_id', 'chuc_vu')
  if (!item) throw new AppError('Không tìm thấy sản phẩm', 404)
  return item
}

export async function create(body) {
  return new SanPham(body).save()
}

export async function update(id, body) {
  const updated = await SanPham.findByIdAndUpdate(id, body, {
    new: true,
    runValidators: true,
  })
  if (!updated) throw new AppError('Không tìm thấy sản phẩm', 404)
  return updated
}

export async function remove(id) {
  const deleted = await SanPham.findByIdAndDelete(id)
  if (!deleted) throw new AppError('Không tìm thấy sản phẩm', 404)
  return { message: 'Đã xóa sản phẩm' }
}
