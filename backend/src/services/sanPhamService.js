import SanPham from '../models/SanPham.js'
import { crudService } from '../utils/crud.js'

const base = crudService(SanPham, {
  name: 'sản phẩm',
  populate: [
    ['danh_muc_id', 'ten_danh_muc'],
    ['nguoi_tao_id', 'chuc_vu'],
  ],
})

export const { getById, create, update, remove } = base

// Danh sách sản phẩm có lọc theo từ khóa, danh mục, trạng thái
export function getAll(query = {}) {
  const filter = {}
  if (query.search) filter.$text = { $search: query.search }
  if (query.danh_muc) filter.danh_muc_id = query.danh_muc
  if (query.trang_thai !== undefined) filter.trang_thai = query.trang_thai === 'true'

  return base.find(filter)
}
