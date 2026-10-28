import DanhMuc from '../models/DanhMuc.js'
import { AppError } from '../utils/appError.js'

export async function getAll() {
  return DanhMuc.find()
    .populate('danh_muc_cha_id', 'ten_danh_muc')
    .populate('nguoi_quan_ly_id', 'chuc_vu')
}

export async function getById(id) {
  const item = await DanhMuc.findById(id)
    .populate('danh_muc_cha_id', 'ten_danh_muc')
    .populate('nguoi_quan_ly_id', 'chuc_vu')
  if (!item) throw new AppError('Không tìm thấy danh mục', 404)
  return item
}

export async function create(body) {
  return new DanhMuc(body).save()
}

export async function update(id, body) {
  const updated = await DanhMuc.findByIdAndUpdate(id, body, {
    new: true,
    runValidators: true,
  })
  if (!updated) throw new AppError('Không tìm thấy danh mục', 404)
  return updated
}

export async function remove(id) {
  const deleted = await DanhMuc.findByIdAndDelete(id)
  if (!deleted) throw new AppError('Không tìm thấy danh mục', 404)
  return { message: 'Đã xóa danh mục' }
}
