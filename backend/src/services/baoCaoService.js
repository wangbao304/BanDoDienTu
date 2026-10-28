import BaoCao from '../models/BaoCao.js'
import { AppError } from '../utils/appError.js'

export async function getAll(query) {
  const filter = {}
  if (query.trang_thai) filter.trang_thai = query.trang_thai
  if (query.loai) filter.loai = query.loai
  if (query.muc_do) filter.muc_do = query.muc_do
  if (query.nhan_vien_id) filter.nhan_vien_id = query.nhan_vien_id

  return BaoCao.find(filter)
    .populate('nhan_vien_id', 'ho_ten email')
    .sort({ createdAt: -1 })
}

export async function getCuaToi(nhanVienId) {
  return BaoCao.find({ nhan_vien_id: nhanVienId }).sort({ createdAt: -1 })
}

export async function create(body) {
  return new BaoCao(body).save()
}

export async function update(id, body) {
  const updated = await BaoCao.findByIdAndUpdate(
    id,
    { $set: body },
    { new: true, runValidators: true }
  )
  if (!updated) throw new AppError('Không tìm thấy báo cáo', 404)
  return updated
}

export async function remove(id) {
  const deleted = await BaoCao.findByIdAndDelete(id)
  if (!deleted) throw new AppError('Không tìm thấy báo cáo', 404)
  return { message: 'Đã xóa báo cáo' }
}
