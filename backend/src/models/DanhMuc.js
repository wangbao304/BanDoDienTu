import mongoose from 'mongoose'

const danhMucSchema = new mongoose.Schema(
  {
    ten_danh_muc: { type: String, required: true },
    mo_ta: { type: String, default: null },
    danh_muc_cha_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DanhMuc',
      default: null,
    },
    nguoi_quan_ly_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NhanVien',
      default: null,
    },
    trang_thai: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export default mongoose.model('DanhMuc', danhMucSchema)
