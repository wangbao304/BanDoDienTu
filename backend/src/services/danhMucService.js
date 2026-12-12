import DanhMuc from '../models/DanhMuc.js'
import { crudService } from '../utils/crud.js'

export const { getAll, getById, create, update, remove } = crudService(DanhMuc, {
  name: 'danh mục',
  populate: [
    ['danh_muc_cha_id', 'ten_danh_muc'],
    ['nguoi_quan_ly_id', 'chuc_vu'],
  ],
})
