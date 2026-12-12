import NhanVien from '../models/NhanVien.js'
import { crudService } from '../utils/crud.js'

const base = crudService(NhanVien, {
  name: 'nhân viên',
  populate: [['nguoi_dung_id', '-mat_khau']],
})

export const { getAll, getById, create, remove } = base

// Trả về kèm thông tin người dùng để trang admin cập nhật ngay
export async function update(id, body) {
  const updated = await base.update(id, body)
  return updated.populate('nguoi_dung_id', '-mat_khau')
}
