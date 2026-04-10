import mongoose from 'mongoose'

const khuyenMaiSchema = new mongoose.Schema(
  {
    ten_khuyen_mai: { type: String, required: true },
    ma_khuyen_mai: { type: String, required: true, unique: true, uppercase: true },
    loai_giam: {
      type: String,
      enum: ['phan_tram', 'so_tien_co_dinh'],
      required: true,
    },
    gia_tri_giam: { type: Number, required: true },
    gia_tri_toi_thieu: { type: Number, default: 0 },
    ngay_bat_dau: { type: Date, required: true },
    ngay_ket_thuc: { type: Date, required: true },
    nguoi_tao_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NhanVien',
      default: null,
    },
    trang_thai: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export default mongoose.model('KhuyenMai', khuyenMaiSchema)
