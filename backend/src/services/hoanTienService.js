// Yêu cầu hoàn tiền do chatbot ghi nhận: chỉ admin (quản lý) được duyệt hoặc từ chối.
// Duyệt xong thì kế toán chuyển tiền thủ công theo cách khách đã trả (chưa nối API hoàn tiền MoMo).
import YeuCauHoanTien from '../models/YeuCauHoanTien.js'
import ThongBao from '../models/ThongBao.js'
import { AppError } from '../utils/appError.js'

export const getAll = ({ trang_thai } = {}) =>
  YeuCauHoanTien.find(trang_thai ? { trang_thai: String(trang_thai) } : {})
    .populate('nguoi_dung_id', 'ho_ten email')
    .sort({ createdAt: -1 })

export async function xuLy(id, { trang_thai, ghi_chu = '' }, quanLy) {
  if (!['da_duyet', 'tu_choi'].includes(trang_thai)) throw new AppError('Trạng thái phải là da_duyet hoặc tu_choi', 400)
  // Chỉ xử lý yêu cầu còn chờ: tránh duyệt 2 lần
  const yc = await YeuCauHoanTien.findOneAndUpdate(
    { _id: id, trang_thai: 'cho_duyet' },
    { trang_thai, ghi_chu: String(ghi_chu).slice(0, 500), nguoi_duyet: quanLy._id },
    { new: true },
  )
  if (!yc) throw new AppError('Không tìm thấy yêu cầu đang chờ duyệt', 404)

  const duyet = trang_thai === 'da_duyet'
  await ThongBao.create({
    nguoi_dung_id: yc.nguoi_dung_id,
    loai: 'don_hang',
    tieu_de: duyet ? '💸 Yêu cầu hoàn tiền đã được duyệt' : 'Yêu cầu hoàn tiền bị từ chối',
    noi_dung: duyet
      ? `Đơn ${yc.ma_don_hang}: shop sẽ hoàn ${yc.so_tien.toLocaleString('vi-VN')}đ trong 3-7 ngày làm việc.`
      : `Đơn ${yc.ma_don_hang}: ${ghi_chu || 'yêu cầu chưa đủ điều kiện hoàn tiền'}. Cần hỗ trợ thêm, bạn gọi hotline 1234 1234.`,
  })
  return yc
}
