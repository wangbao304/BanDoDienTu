import mongoose from 'mongoose'

const hoaDonSchema = new mongoose.Schema(
  {
    don_hang_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DonHang',
      required: true,
      unique: true,
    },
    ma_hoa_don: { type: String, required: true, unique: true },
    tong_tien: { type: Number, required: true },
    trang_thai_tt: {
      type: String,
      enum: ['chua_tt', 'da_tt', 'hoan_tien'],
      default: 'chua_tt',
    },
    ngay_xuat: { type: Date, default: Date.now },
    nhan_vien_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NhanVien',
      default: null,
    },
  },
  { timestamps: true }
)

export default mongoose.model('HoaDon', hoaDonSchema)
