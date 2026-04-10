import mongoose from 'mongoose'

const donHangChiTietSchema = new mongoose.Schema({
  san_pham_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SanPham',
    required: true,
  },
  so_luong: { type: Number, required: true, min: 1 },
  don_gia: { type: Number, required: true },
})

const donHangSchema = new mongoose.Schema(
  {
    nguoi_dung_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      default: null,
    },
    ma_don_hang: { type: String, required: true, unique: true },
    tong_tien: { type: Number, required: true },
    giam_gia: { type: Number, default: 0 },
    tien_thanh_toan: { type: Number, required: true },
    trang_thai: {
      type: String,
      enum: ['cho_thanh_toan', 'cho_xac_nhan', 'dang_giao', 'da_giao', 'huy'],
      default: 'cho_xac_nhan',
    },
    dia_chi_giao: { type: String, required: true },
    phuong_thuc_tt: { type: String, required: true },
    nhan_vien_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NhanVien',
      default: null,
    },
    chi_tiet: [donHangChiTietSchema],
  },
  { timestamps: true }
)

export default mongoose.model('DonHang', donHangSchema)
