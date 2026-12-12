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
    // Thời điểm đặt lại mật khẩu: JWT cấp trước mốc này bị coi là hết hiệu lực
    doi_mat_khau_luc: { type: Date, default: null },
  },
  { timestamps: true }
)

nguoiDungSchema.pre('save', async function (next) {
  if (!this.isModified('mat_khau')) return next()
  this.mat_khau = await bcrypt.hash(this.mat_khau, 10)
  // Đổi mật khẩu thì link đặt lại mật khẩu cũ (nếu có) không dùng được nữa
  this.reset_token = null
  this.reset_token_expiry = null
  next()
})

nguoiDungSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.mat_khau)
}

// JWT được cấp trước lần đặt lại mật khẩu gần nhất → không còn hợp lệ
nguoiDungSchema.methods.isTokenRevoked = function (tokenIssuedAt) {
  if (!this.doi_mat_khau_luc) return false
  return tokenIssuedAt < Math.floor(this.doi_mat_khau_luc.getTime() / 1000)
}

export default mongoose.model('NguoiDung', nguoiDungSchema)
