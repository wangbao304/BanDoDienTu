import mongoose from 'mongoose'

const baoCaoSchema = new mongoose.Schema(
  {
    tieu_de: { type: String, required: true, trim: true },
    noi_dung: { type: String, required: true },
    loai: {
      type: String,
      enum: ['su_co', 'de_xuat', 'cap_nhat', 'khac'],
      default: 'khac',
    },
    muc_do: {
      type: String,
      enum: ['thap', 'trung', 'cao', 'khan_cap'],
      default: 'trung',
    },
    nhan_vien_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      default: null,
    },
    ten_nhan_vien: { type: String, default: 'Nhân viên' },
    trang_thai: {
      type: String,
      enum: ['cho_doc', 'da_doc', 'da_xu_ly'],
      default: 'cho_doc',
    },
    phan_hoi: { type: String, default: '' },
  },
  { timestamps: true }
)

export default mongoose.model('BaoCao', baoCaoSchema)
