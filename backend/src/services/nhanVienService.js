import NhanVien from '../models/NhanVien.js'
import { AppError } from '../utils/appError.js'

export async function getAll() {
  return NhanVien.find().populate('nguoi_dung_id', '-mat_khau')
}

export async function getById(id) {
  const item = await NhanVien.findById(id).populate('nguoi_dung_id', '-mat_khau')
  if (!item) throw new AppError('Không tìm thấy nhân viên', 404)
  return item
}

export async function create(body) {
  return new NhanVien(body).save()
}

export async function update(id, body) {
  const updated = await NhanVien.findByIdAndUpdate(id, body, {
    new: true,
    runValidators: true,
  }).populate('nguoi_dung_id', '-mat_khau')
  if (!updated) throw new AppError('Không tìm thấy nhân viên', 404)
  return updated
}

export async function remove(id) {
  const deleted = await NhanVien.findByIdAndDelete(id)
  if (!deleted) throw new AppError('Không tìm thấy nhân viên', 404)
  return { message: 'Đã xóa nhân viên' }
}
