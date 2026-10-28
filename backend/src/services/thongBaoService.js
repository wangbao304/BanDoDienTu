import ThongBao from '../models/ThongBao.js'
import { AppError } from '../utils/appError.js'

export async function getMine(userId) {
  return ThongBao.find({ nguoi_dung_id: userId })
    .sort({ createdAt: -1 })
    .limit(30)
}

export async function markRead(id, userId) {
  const updated = await ThongBao.findOneAndUpdate(
    { _id: id, nguoi_dung_id: userId },
    { da_doc: true },
    { new: true }
  )
  if (!updated) throw new AppError('Không tìm thấy thông báo', 404)
  return updated
}

export async function markAllRead(userId) {
  await ThongBao.updateMany({ nguoi_dung_id: userId, da_doc: false }, { da_doc: true })
  return { message: 'Đã đánh dấu tất cả là đã đọc' }
}
