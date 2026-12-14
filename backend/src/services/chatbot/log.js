// Ghi nhật ký từng lượt chat (mục 3). Lỗi ghi log không được làm hỏng câu trả lời cho khách.
import NhatKyChat from '../../models/NhatKyChat.js'

export async function ghiNhatKy(entry) {
  try {
    await NhatKyChat.create(entry)
  } catch (err) {
    console.warn('Không ghi được nhật ký chat:', err.message)
  }
}

// Admin xem nhật ký: lọc theo lượt có cảnh báo/lỗi, ý định, khách
export function layNhatKy({ co_canh_bao, y_dinh, nguoi_dung_id, limit = 50 } = {}) {
  const filter = {}
  if (co_canh_bao === 'true') filter.$or = [{ 'canh_bao.0': { $exists: true } }, { loi: { $ne: null } }]
  if (y_dinh) filter.y_dinh = String(y_dinh)
  if (nguoi_dung_id) filter.nguoi_dung_id = String(nguoi_dung_id)
  return NhatKyChat.find(filter)
    .populate('nguoi_dung_id', 'ho_ten email')
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 50, 200))
}
