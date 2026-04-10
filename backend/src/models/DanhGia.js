import mongoose from 'mongoose'

const danhGiaSchema = new mongoose.Schema(
  {
    nguoi_dung_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      required: true,
    },
    san_pham_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SanPham',
      required: true,
    },
    diem_danh_gia: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    noi_dung: { type: String, default: null },
    da_duyet: { type: Boolean, default: true },
    tra_loi: { type: String, default: null },
    nguoi_tra_loi: { type: String, default: null },
    thoi_gian_tra_loi: { type: Date, default: null },
  },
  { timestamps: true }
)

export default mongoose.model('DanhGia', danhGiaSchema)
