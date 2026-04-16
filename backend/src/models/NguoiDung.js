import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const nguoiDungSchema = new mongoose.Schema(
  {
    ho_ten: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mat_khau: { type: String, required: true, minlength: 6 },
    so_dien_thoai: { type: String, default: null },
    dia_chi: { type: String, default: null },
    vai_tro: {
      type: String,
      enum: ['guest', 'customer', 'staff', 'admin'],
      default: 'customer',
    },
    trang_thai: { type: Boolean, default: true },
    reset_token: { type: String, default: null },
    reset_token_expiry: { type: Date, default: null },
  },
  { timestamps: true }
)

nguoiDungSchema.pre('save', async function (next) {
  if (!this.isModified('mat_khau')) return next()
  this.mat_khau = await bcrypt.hash(this.mat_khau, 10)
  next()
})

nguoiDungSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.mat_khau)
}

export default mongoose.model('NguoiDung', nguoiDungSchema)
