import DanhGia from '../models/DanhGia.js'
import ThongBao from '../models/ThongBao.js'
import { AppError } from '../utils/appError.js'

export async function getAll(query) {
  const filter = {}
  if (query.san_pham_id) filter.san_pham_id = query.san_pham_id
  if (query.da_duyet !== undefined) filter.da_duyet = query.da_duyet === 'true'

  return DanhGia.find(filter)
    .populate('nguoi_dung_id', 'ho_ten email')
    .populate('san_pham_id', 'ten_san_pham hinh_anh ma_san_pham')
    .sort({ createdAt: -1 })
}

export async function create(userId, { san_pham_id, diem_danh_gia, noi_dung }) {
  const item = new DanhGia({
    nguoi_dung_id: userId,
    san_pham_id,
    diem_danh_gia,
    noi_dung,
  })
  const saved = await item.save()
  return await saved.populate('nguoi_dung_id', 'ho_ten email')
}


export async function traLoi(id, { tra_loi, nguoi_tra_loi }) {
  const updated = await DanhGia.findByIdAndUpdate(
    id,
    { tra_loi, nguoi_tra_loi, thoi_gian_tra_loi: new Date() },
    { new: true }
  )
    .populate('nguoi_dung_id', 'ho_ten email')
    .populate('san_pham_id', 'ten_san_pham hinh_anh ma_san_pham')
  if (!updated) throw new AppError('Không tìm thấy đánh giá', 404)

  if (updated.nguoi_dung_id?._id) {
    await ThongBao.create({
      nguoi_dung_id: updated.nguoi_dung_id._id,
      tieu_de: '💬 Đánh giá của bạn có phản hồi mới',
      noi_dung: `${nguoi_tra_loi || 'Cửa hàng'} vừa trả lời đánh giá của bạn về sản phẩm "${updated.san_pham_id?.ten_san_pham || ''}"`,
      loai: 'danh_gia',
      lien_ket: `/san-pham/${updated.san_pham_id?._id}`,
    }).catch(() => {})
  }

  return updated
}

export async function duyet(id, da_duyet) {
  const updated = await DanhGia.findByIdAndUpdate(
    id,
    { da_duyet: da_duyet ?? true },
    { new: true }
  )
  if (!updated) throw new AppError('Không tìm thấy đánh giá', 404)
  return updated
}

export async function remove(id) {
  const deleted = await DanhGia.findByIdAndDelete(id)
  if (!deleted) throw new AppError('Không tìm thấy đánh giá', 404)
  return { message: 'Đã xóa đánh giá' }
}
