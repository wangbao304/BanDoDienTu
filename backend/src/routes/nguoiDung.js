import express from 'express'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import NguoiDung from '../models/NguoiDung.js'
import { generateToken, protect, protectSelf } from '../middleware/auth.js'
import { sendWelcomeEmail, sendPasswordResetEmail } from '../utils/emailService.js'

const router = express.Router()

// ── Public routes ────────────────────────────────────────────────────────────

// POST /api/nguoi-dung/dang-nhap
router.post('/dang-nhap', async (req, res) => {
  try {
    const { email, mat_khau } = req.body
    if (!email || !mat_khau)
      return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu' })

    const user = await NguoiDung.findOne({ email: email.toLowerCase() })
    if (!user) return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' })
    if (!user.trang_thai) return res.status(403).json({ message: 'Tài khoản đã bị khóa' })

    const isMatch = await user.matchPassword(mat_khau)
    if (!isMatch) return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' })

    const { mat_khau: _, ...result } = user.toObject()
    res.json({ ...result, token: generateToken(user._id) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/nguoi-dung — Đăng ký
router.post('/', async (req, res) => {
  try {
    const user = new NguoiDung(req.body)
    const saved = await user.save()
    const { mat_khau, ...result } = saved.toObject()

    // Gửi email chào mừng (không block response)
    sendWelcomeEmail({ email: saved.email, ho_ten: saved.ho_ten }).catch(() => {})

    res.status(201).json({ ...result, token: generateToken(saved._id) })
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'Email này đã được sử dụng. Vui lòng chọn email khác.' })
    res.status(400).json({ message: err.message })
  }
})

// POST /api/nguoi-dung/quen-mat-khau — Yêu cầu đặt lại mật khẩu
router.post('/quen-mat-khau', async (req, res) => {
  try {
    const { email } = req.body
    if (!email) return res.status(400).json({ message: 'Vui lòng nhập email.' })

    const user = await NguoiDung.findOne({ email: email.toLowerCase() })
    // Luôn trả về thành công để tránh user enumeration
    if (!user) return res.json({ message: 'Nếu email tồn tại, bạn sẽ nhận được hướng dẫn qua email.' })

    const token = crypto.randomBytes(32).toString('hex')
    user.reset_token = token
    user.reset_token_expiry = new Date(Date.now() + 15 * 60 * 1000) // 15 phút
    await user.save()

    await sendPasswordResetEmail({ email: user.email, ho_ten: user.ho_ten, resetToken: token })

    res.json({ message: 'Nếu email tồn tại, bạn sẽ nhận được hướng dẫn qua email.' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/nguoi-dung/dat-lai-mat-khau — Đặt lại mật khẩu bằng token
router.post('/dat-lai-mat-khau', async (req, res) => {
  try {
    const { token, mat_khau_moi } = req.body
    if (!token || !mat_khau_moi)
      return res.status(400).json({ message: 'Thông tin không hợp lệ.' })
    if (mat_khau_moi.length < 6)
      return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự.' })

    const user = await NguoiDung.findOne({
      reset_token: token,
      reset_token_expiry: { $gt: new Date() },
    })
    if (!user) return res.status(400).json({ message: 'Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.' })

    user.mat_khau = mat_khau_moi
    user.reset_token = null
    user.reset_token_expiry = null
    await user.save()

    res.json({ message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay bây giờ.' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// ── Protected routes ─────────────────────────────────────────────────────────

// GET /api/nguoi-dung/me — Lấy thông tin bản thân
router.get('/me', protect, (req, res) => {
  res.json(req.user)
})

// GET /api/nguoi-dung/:id
router.get('/:id', protect, protectSelf, async (req, res) => {
  try {
    const user = await NguoiDung.findById(req.params.id).select('-mat_khau -reset_token -reset_token_expiry')
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PUT /api/nguoi-dung/:id — Cập nhật (chỉ chính user hoặc admin)
router.put('/:id', protect, protectSelf, async (req, res) => {
  try {
    if (req.body.mat_khau) {
      req.body.mat_khau = await bcrypt.hash(req.body.mat_khau, 10)
    }
    // Không cho tự đổi vai_tro
    if (req.user.vai_tro !== 'admin') delete req.body.vai_tro

    const updated = await NguoiDung.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select('-mat_khau -reset_token -reset_token_expiry')
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy người dùng' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/nguoi-dung/:id/doi-mat-khau — Đổi mật khẩu (verify mật khẩu cũ)
router.put('/:id/doi-mat-khau', protect, protectSelf, async (req, res) => {
  try {
    const { mat_khau_cu, mat_khau_moi } = req.body
    if (!mat_khau_cu || !mat_khau_moi)
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin.' })
    if (mat_khau_moi.length < 6)
      return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' })

    const user = await NguoiDung.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' })

    const isMatch = await user.matchPassword(mat_khau_cu)
    if (!isMatch) return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng.' })

    user.mat_khau = mat_khau_moi
    await user.save()
    res.json({ message: 'Đổi mật khẩu thành công.' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/nguoi-dung — Chỉ admin
router.get('/', protect, async (req, res) => {
  try {
    if (req.user.vai_tro !== 'admin')
      return res.status(403).json({ message: 'Không có quyền.' })
    const users = await NguoiDung.find().select('-mat_khau -reset_token -reset_token_expiry')
    res.json(users)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// DELETE /api/nguoi-dung/:id — Chỉ admin
router.delete('/:id', protect, async (req, res) => {
  try {
    if (req.user.vai_tro !== 'admin')
      return res.status(403).json({ message: 'Không có quyền.' })
    const deleted = await NguoiDung.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy người dùng' })
    res.json({ message: 'Đã xóa người dùng' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
