import mongoose from 'mongoose'

// Yêu cầu hoàn tiền do chatbot ghi nhận. Chỉ admin (quản lý) được duyệt hoặc từ chối.
const yeuCauHoanTienSchema = new mongoose.Schema(
  {
    don_hang_id: { type: mongoose.Schema.Types.ObjectId, ref: 'DonHang', required: true },
    nguoi_dung_id: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    ma_don_hang: { type: String, required: true },
    so_tien: { type: Number, required: true },
    ly_do: { type: String, required: true, maxlength: 500 },
    trang_thai: { type: String, enum: ['cho_duyet', 'da_duyet', 'tu_choi'], default: 'cho_duyet' },
    nguoi_duyet: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', default: null },
    ghi_chu: { type: String, default: '' },
  },
  { timestamps: true }
)

export default mongoose.model('YeuCauHoanTien', yeuCauHoanTienSchema)
