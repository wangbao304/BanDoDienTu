import mongoose from 'mongoose'

const nhanVienSchema = new mongoose.Schema(
  {
    nguoi_dung_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      required: true,
      unique: true,
    },
    chuc_vu: { type: String, required: true },
    phong_ban: { type: String, default: null },
    ngay_vao_lam: { type: Date, default: null },
  },
  { timestamps: true }
)

export default mongoose.model('NhanVien', nhanVienSchema)
