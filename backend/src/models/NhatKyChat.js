import mongoose from 'mongoose'

// Nhật ký từng lượt chat: agent trả lời sai thì admin tra lại được ngay (câu hỏi, ý định,
// model, công cụ đã gọi, cảnh báo, token). Tự xóa sau 30 ngày.
const nhatKyChatSchema = new mongoose.Schema(
  {
    nguoi_dung_id: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', default: null },
    ip: { type: String, default: null }, // để giới hạn lượt chat của khách chưa đăng nhập
    cau_hoi: String,
    y_dinh: String,
    model: { type: String, default: null }, // null = trả lời có sẵn, không gọi AI
    cong_cu: [{ _id: false, ten: String, tham_so: Object, ket_qua: String }],
    tra_loi: String,
    canh_bao: [String], // ví dụ: 'cau_lenh_la', 'lo_thong_tin', 'hua_hoan_tien'
    tu_cache: { type: Boolean, default: false },
    token: { vao: Number, ra: Number, cache: Number },
    thoi_gian_ms: Number,
    loi: { type: String, default: null },
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 },
  },
)

// Đếm nhanh lượt chat theo khách / IP khi kiểm tra hạn mức (quota.js)
nhatKyChatSchema.index({ nguoi_dung_id: 1, createdAt: -1 })
nhatKyChatSchema.index({ ip: 1, createdAt: -1 })

export default mongoose.model('NhatKyChat', nhatKyChatSchema)
