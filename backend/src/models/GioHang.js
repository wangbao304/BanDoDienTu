import mongoose from 'mongoose'

const gioHangChiTietSchema = new mongoose.Schema({
  san_pham_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SanPham',
    required: true,
  },
  so_luong: { type: Number, required: true, default: 1, min: 1 },
  don_gia: { type: Number, required: true },
})

const gioHangSchema = new mongoose.Schema(
  {
    session_id: { type: String, default: null },
    nguoi_dung_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      default: null,
    },
    chi_tiet: [gioHangChiTietSchema],
  },
  { timestamps: true }
)

export default mongoose.model('GioHang', gioHangSchema)
