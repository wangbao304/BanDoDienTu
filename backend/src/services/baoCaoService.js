import BaoCao from '../models/BaoCao.js'
import { crudService } from '../utils/crud.js'

export const { create, update, remove } = crudService(BaoCao, { name: 'báo cáo' })

const FILTER_FIELDS = ['trang_thai', 'loai', 'muc_do', 'nhan_vien_id']

export function getAll(query = {}) {
  const filter = {}
  for (const field of FILTER_FIELDS) {
    if (query[field]) filter[field] = query[field]
  }
  return BaoCao.find(filter).populate('nhan_vien_id', 'ho_ten email').sort({ createdAt: -1 })
}

export const getCuaToi = (nhanVienId) =>
  BaoCao.find({ nhan_vien_id: nhanVienId }).sort({ createdAt: -1 })
