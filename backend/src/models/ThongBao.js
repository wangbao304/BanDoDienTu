import mongoose from 'mongoose'

const thongBaoSchema = new mongoose.Schema(
  {
    nguoi_dung_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      required: true,
    },
    tieu_de: { type: String, required: true },
    noi_dung: { type: String, required: true },
    loai: {
      type: String,
      enum: ['don_hang', 'danh_gia', 'khuyen_mai', 'he_thong'],
      default: 'he_thong',
    },
    lien_ket: { type: String, default: null },
    da_doc: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.model('ThongBao', thongBaoSchema)
