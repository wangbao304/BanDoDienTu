import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import NguoiDung from '../models/NguoiDung.js'
import { generateToken } from '../middleware/auth.js'
import { sendWelcomeEmail, sendPasswordResetEmail } from '../utils/emailService.js'
import { AppError } from '../utils/appError.js'

const hideSensitive = (user) => {
  const { mat_khau, ...result } = user.toObject()
  return result
}

const pick = (obj, keys) =>
  Object.fromEntries(Object.entries(obj || {}).filter(([k]) => keys.includes(k)))

export async function dangNhap({ email, mat_khau }) {
  if (!email || !mat_khau) {
    throw new AppError('Vui lòng nhập email và mật khẩu', 400)
  }

  const user = await NguoiDung.findOne({ email: email.toLowerCase() })
  if (!user) throw new AppError('Email hoặc mật khẩu không đúng', 401)
  if (!user.trang_thai) throw new AppError('Tài khoản đã bị khóa', 403)

  const isMatch = await user.matchPassword(mat_khau)
  if (!isMatch) throw new AppError('Email hoặc mật khẩu không đúng', 401)

  return { ...hideSensitive(user), token: generateToken(user._id) }
}

// currentUser: người đang gọi API (undefined nếu là khách tự đăng ký)
export async function dangKy(body, currentUser) {
  try {
    // Chỉ nhận các trường cho phép — chặn khách tự đặt vai_tro: 'admin'
    const data = pick(body, ['ho_ten', 'email', 'mat_khau', 'so_dien_thoai', 'dia_chi'])
    if (currentUser?.vai_tro === 'admin') {
      Object.assign(data, pick(body, ['vai_tro', 'trang_thai']))
    }

    const user = new NguoiDung(data)
    const saved = await user.save()
    sendWelcomeEmail({ email: saved.email, ho_ten: saved.ho_ten }).catch(() => { })
    return { ...hideSensitive(saved), token: generateToken(saved._id) }
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError('Email này đã được sử dụng. Vui lòng chọn email khác.', 400)
    }
    throw err
  }
}

const GENERIC_MESSAGE = 'Nếu email tồn tại, bạn sẽ nhận được hướng dẫn qua email.'

export async function datLaiMatKhau({ token, mat_khau_moi }) {
  // Kiểm tra kiểu: body JSON có thể gửi object/mảng, crypto.update() sẽ ném lỗi 500
  if (typeof token !== 'string' || typeof mat_khau_moi !== 'string' || !token) {
    throw new AppError('Thông tin không hợp lệ.', 400)
  }
  if (mat_khau_moi.length < 6) throw new AppError('Mật khẩu phải có ít nhất 6 ký tự.', 400)

  // Hash token thô nhận từ email trước khi so sánh với DB (DB lưu hash)
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')

  const user = await NguoiDung.findOne({
    reset_token: tokenHash,
    reset_token_expiry: { $gt: new Date() },
  })
  if (!user) throw new AppError('Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.', 400)

  user.mat_khau = mat_khau_moi // hook pre('save') sẽ hash và xóa reset_token
  user.doi_mat_khau_luc = new Date() // đăng xuất mọi phiên đăng nhập cũ
  await user.save()

  return { message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay bây giờ.' }
}

export async function getById(id) {
  const user = await NguoiDung.findById(id).select('-mat_khau -reset_token -reset_token_expiry')
  if (!user) throw new AppError('Không tìm thấy người dùng', 404)
  return user
}

// Trường người dùng được tự sửa / trường chỉ admin được sửa
const SELF_FIELDS = ['ho_ten', 'so_dien_thoai', 'dia_chi']
const ADMIN_FIELDS = ['email', 'vai_tro', 'trang_thai']

export async function updateById(id, body, currentUser) {
  const isAdmin = currentUser.vai_tro === 'admin'
  const payload = pick(body, isAdmin ? [...SELF_FIELDS, ...ADMIN_FIELDS] : SELF_FIELDS)

  // Giữ cách đổi mật khẩu hiện tại của TaiKhoan.jsx / trang admin, nhưng có kiểm tra độ dài
  if (body?.mat_khau) {
    if (typeof body.mat_khau !== 'string' || body.mat_khau.length < 6) {
      throw new AppError('Mật khẩu phải có ít nhất 6 ký tự.', 400)
    }
    payload.mat_khau = await bcrypt.hash(body.mat_khau, 10)
    payload.reset_token = null // findByIdAndUpdate không chạy hook pre('save')
    payload.reset_token_expiry = null
  }

  const updated = await NguoiDung.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).select('-mat_khau -reset_token -reset_token_expiry')
  if (!updated) throw new AppError('Không tìm thấy người dùng', 404)
  return updated
}

export async function doiMatKhau(id, { mat_khau_cu, mat_khau_moi }) {
  if (!mat_khau_cu || !mat_khau_moi) {
    throw new AppError('Vui lòng nhập đầy đủ thông tin.', 400)
  }
  if (mat_khau_moi.length < 6) {
    throw new AppError('Mật khẩu mới phải có ít nhất 6 ký tự.', 400)
  }

  const user = await NguoiDung.findById(id)
  if (!user) throw new AppError('Không tìm thấy người dùng.', 404)

  const isMatch = await user.matchPassword(mat_khau_cu)
  if (!isMatch) throw new AppError('Mật khẩu hiện tại không đúng.', 400)

  user.mat_khau = mat_khau_moi
  await user.save()
  return { message: 'Đổi mật khẩu thành công.' }
}

export async function getAll(currentUser) {
  if (currentUser.vai_tro !== 'admin') throw new AppError('Không có quyền.', 403)
  return NguoiDung.find().select('-mat_khau -reset_token -reset_token_expiry')
}

export async function remove(id, currentUser) {
  if (currentUser.vai_tro !== 'admin') throw new AppError('Không có quyền.', 403)
  const deleted = await NguoiDung.findByIdAndDelete(id)
  if (!deleted) throw new AppError('Không tìm thấy người dùng', 404)
  return { message: 'Đã xóa người dùng' }
}

export async function quenMatKhau(email) {
  if (typeof email !== 'string' || !email.trim()) {
    throw new AppError('Vui lòng nhập email.', 400)
  }
  const user = await NguoiDung.findOne({ email: email.trim().toLowerCase() })
  if (!user) return { message: GENERIC_MESSAGE }

  const token = crypto.randomBytes(32).toString('hex')
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
  await NguoiDung.updateOne(
    { _id: user._id },
    {
      reset_token: tokenHash,
      reset_token_expiry: new Date(Date.now() + 15 * 60 * 1000),
    },
  )

  // Phải await: trên Vercel (serverless) hàm bị dừng ngay sau khi trả response,
  // nếu không chờ thì mail chưa kịp gửi. Lỗi gửi mail chỉ ghi log, không lộ cho client.
  try {
    await sendPasswordResetEmail({ email: user.email, ho_ten: user.ho_ten, resetToken: token })
  } catch (err) {
    console.error('Gửi email đặt lại mật khẩu thất bại:', err.message)
  }

  return { message: GENERIC_MESSAGE }
}