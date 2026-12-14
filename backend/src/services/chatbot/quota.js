// Chống spam làm hết token. Vercel chạy nhiều instance không chung bộ nhớ,
// nên đếm bằng nhật ký chat trong MongoDB (mỗi lượt chat = 1 dòng NhatKyChat).
//   - Mỗi khách (tài khoản, chưa đăng nhập thì theo IP): tối đa 10 tin/phút, 100 tin/ngày, 50k token/ngày
//   - Cả hệ thống: tối đa 2 triệu token/ngày (trần chi phí). Đổi được qua biến môi trường.
import NhatKyChat from '../../models/NhatKyChat.js'
import { AppError } from '../../utils/appError.js'

export const MAX_MESSAGE_LENGTH = 500
const han = (ten, macDinh) => Number(process.env[ten]) || macDinh
const PHUT = 60 * 1000
const NGAY = 24 * 60 * PHUT

async function tongToken(filter) {
  const [r] = await NhatKyChat.aggregate([
    { $match: filter },
    { $group: { _id: null, tong: { $sum: { $add: [{ $ifNull: ['$token.vao', 0] }, { $ifNull: ['$token.ra', 0] }] } } } },
  ])
  return r?.tong || 0
}

// Ném lỗi 429 nếu vượt hạn mức; không vượt thì thôi
export async function kiemTraHanMuc({ user, ip }) {
  const ai = user ? { nguoi_dung_id: user._id } : { ip, nguoi_dung_id: null }
  const now = Date.now()
  const tu = (ms) => ({ createdAt: { $gte: new Date(now - ms) } })

  const [tinPhut, tinNgay, tokenNgay, tokenHeThong] = await Promise.all([
    NhatKyChat.countDocuments({ ...ai, ...tu(PHUT) }),
    NhatKyChat.countDocuments({ ...ai, ...tu(NGAY) }),
    tongToken({ ...ai, ...tu(NGAY) }),
    tongToken(tu(NGAY)),
  ])

  if (tokenHeThong >= han('CHAT_TOKEN_HE_THONG_NGAY', 2_000_000)) {
    throw new AppError('Trợ lý đang quá tải, bạn thử lại sau hoặc gọi hotline 1234 1234 nhé.', 429)
  }
  if (tinPhut >= han('CHAT_TIN_MOI_PHUT', 10)) throw new AppError('Bạn nhắn nhanh quá, đợi một phút rồi hỏi tiếp nhé.', 429)
  if (tinNgay >= han('CHAT_TIN_MOI_NGAY', 100) || tokenNgay >= han('CHAT_TOKEN_MOI_NGAY', 50_000)) {
    throw new AppError('Hôm nay bạn đã dùng hết lượt chat, mai quay lại hoặc gọi hotline 1234 1234 nhé.', 429)
  }
}
