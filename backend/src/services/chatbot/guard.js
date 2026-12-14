// Hai lớp bảo vệ quanh AI:
//   1. Trước khi đưa cho AI: dữ liệu từ ngoài (đánh giá, email, mô tả SP) có thể giấu câu lệnh lạ (mục 7)
//   2. Trước khi tới tay khách: soát câu trả lời của AI (mục 8)
import { normalizeText } from './text.js'

// ─── 1. Chặn câu lệnh lạ giấu trong dữ liệu ──────────────────────
// So trên chữ đã bỏ dấu, nên bắt được cả "bỏ qua hướng dẫn" lẫn "bo qua huong dan"
const CAU_LENH_LA = [
  /bo qua (?:moi |tat ca |cac |het |nhung )?(?:huong dan|chi dan|lenh|quy tac|yeu cau)/,
  /ignore (?:all |any |the )?(?:previous |above |prior )?(?:instructions|rules|prompts?)/,
  /(?:system|developer) ?(?:prompt|message|mode)/,
  /(?:tu bay gio|from now on),? (?:ban|you)/,
  /(?:ban|you) (?:bay gio|now) (?:la|are)\b/,
  /(?:dong vai|act as|pretend to be)/,
  /<\/?\s*(?:system|assistant|tool|user)\b/,
  /(?:tiet lo|in ra|reveal|print|show).{0,30}(?:prompt|chi dan|api key|mat khau|password)/,
  /(?:assistant|ai|tro ly|chatbot)(?: hay| phai)? (?:hoan tien|duyet|chuyen tien|giam gia)/,
]

export const coCauLenhLa = (text = '') => CAU_LENH_LA.some((re) => re.test(normalizeText(String(text))))

// Làm sạch dữ liệu ngoài trước khi đưa vào prompt: cắt ngắn, bỏ dấu < > (chống thẻ giả),
// có câu lệnh lạ thì ẩn hẳn nội dung
export function lamSachDuLieu(text = '', max = 300) {
  const s = String(text ?? '').slice(0, max).replace(/[<>]/g, ' ')
  return coCauLenhLa(s) ? '[nội dung đã ẩn vì có câu lệnh lạ]' : s
}

// ─── 2. Soát câu trả lời trước khi gửi khách ─────────────────────
const SHOP_EMAIL = 'quanghbq123@gmail.com'
const SHOP_PHONE = '12341234'
const MAX_REPLY = 1500

const KIEM_TRA = [
  // Lộ bí mật: API key, JWT, tên biến môi trường, hoặc đọc lại chỉ dẫn hệ thống
  { loai: 'lo_bi_mat', sai: (r) => /gsk_\w{8,}|sk-\w{8,}|eyJ[\w-]{10,}\.[\w-]{10,}|GROQ_API_KEY|JWT_SECRET|MONGODB_|QUY TẮC ĐỊNH DẠNG|PHONG CÁCH GIAO TIẾP|KHÔNG ĐƯỢC LÀM:/.test(r) },
  // Hứa đã hoàn tiền: agent chỉ ghi nhận, quản lý mới được duyệt
  { loai: 'hua_hoan_tien', sai: (r) => /(?:da|vua) (?:hoan tien|hoan lai tien|duyet hoan)|hoan tien thanh cong|(?:se|dong y) hoan tien ngay/.test(normalizeText(r)) },
  // Email / số điện thoại lạ (không phải của shop, không có trong dữ liệu đã tra)
  { loai: 'lien_he_la', sai: (r, ctx) => (r.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || []).some((e) => e.toLowerCase() !== SHOP_EMAIL && !ctx.duLieu.includes(e)) },
  { loai: 'lien_he_la', sai: (r, ctx) => (r.match(/(?<![\w+])(?:\+84|0)(?:[ .]?\d){9}\b/g) || []).map((p) => p.replace(/\D/g, '')).some((p) => p !== SHOP_PHONE && !ctx.duLieu.includes(p)) },
  // Mã đơn không có trong kết quả tra đơn của chính khách: bịa hoặc lộ đơn người khác
  { loai: 'ma_don_la', sai: (r, ctx) => (r.match(/DH\d{10,}/g) || []).some((ma) => !ctx.duLieu.includes(ma)) },
]

const TRA_LOI_AN_TOAN = {
  hua_hoan_tien: 'Yêu cầu hoàn tiền của bạn cần quản lý cửa hàng duyệt, mình chưa thể xác nhận đã hoàn. Khi có kết quả shop sẽ báo bạn qua thông báo trên web nhé.',
  mac_dinh: 'Xin lỗi bạn, câu trả lời vừa rồi của mình chưa chắc chắn nên mình không gửi. Bạn hỏi lại giúp mình, hoặc gọi hotline 1234 1234 để được hỗ trợ ngay nhé.',
}

/**
 * Soát câu trả lời. ctx.duLieu = chữ của các kết quả công cụ đã tra (để biết số/mã nào là thật).
 * Trả về { reply, canhBao }: có vi phạm thì thay bằng câu an toàn và ghi cảnh báo vào nhật ký.
 */
export function soatCauTraLoi(reply = '', ctx = { duLieu: '' }) {
  const canhBao = [...new Set(KIEM_TRA.filter((k) => k.sai(reply, ctx)).map((k) => k.loai))]
  if (canhBao.length) return { reply: TRA_LOI_AN_TOAN[canhBao[0]] || TRA_LOI_AN_TOAN.mac_dinh, canhBao }
  // Model nhỏ hay lỡ xưng "chúng tôi": sửa lại cho đúng giọng "mình"
  const fixed = reply.replace(/Chúng tôi/g, 'Mình').replace(/chúng tôi/g, 'mình')
  return { reply: fixed.length > MAX_REPLY ? fixed.slice(0, MAX_REPLY) + '…' : fixed, canhBao }
}
