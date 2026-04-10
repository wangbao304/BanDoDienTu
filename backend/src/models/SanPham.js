import mongoose from 'mongoose'

const sanPhamSchema = new mongoose.Schema(
  {
    ten_san_pham: { type: String, required: true, trim: true },
    ma_san_pham: { type: String, required: true, unique: true, trim: true },
    danh_muc_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DanhMuc',
      required: true,
    },
    gia_ban: { type: Number, required: true },
    gia_goc: { type: Number, default: null },
    so_luong_ton: { type: Number, default: 0 },
    mo_ta: { type: String, default: null },
    hinh_anh: { type: String, default: null },
    nguoi_tao_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NhanVien',
      default: null,
    },
    trang_thai: { type: Boolean, default: true },
  },
  { timestamps: true }
)

sanPhamSchema.index({ ten_san_pham: 'text', mo_ta: 'text', ma_san_pham: 'text' })

export default mongoose.model('SanPham', sanPhamSchema)
