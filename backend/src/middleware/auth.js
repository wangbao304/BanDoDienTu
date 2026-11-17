import jwt from 'jsonwebtoken'
import NguoiDung from '../models/NguoiDung.js'

// Không dùng giá trị dự phòng: thiếu JWT_SECRET thì báo lỗi rõ ràng
const getSecret = () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET chưa được cấu hình')
  return process.env.JWT_SECRET
}

export const generateToken = (userId) =>
  jwt.sign({ id: userId }, getSecret(), { expiresIn: '7d' })

// Bảo vệ route — yêu cầu Bearer token hợp lệ
export const protect = async (req, res, next) => {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Không có quyền truy cập. Vui lòng đăng nhập.' })
  }
  try {
    const decoded = jwt.verify(auth.split(' ')[1], getSecret())
    req.user = await NguoiDung.findById(decoded.id).select('-mat_khau')
    if (!req.user) return res.status(401).json({ message: 'Token không hợp lệ.' })
    if (!req.user.trang_thai) return res.status(403).json({ message: 'Tài khoản đã bị khóa.' })
    next()
  } catch {
    res.status(401).json({ message: 'Token hết hạn. Vui lòng đăng nhập lại.' })
  }
}

// Gắn req.user nếu có token hợp lệ, nếu không thì coi như khách (không báo lỗi)
export const optionalAuth = async (req, _res, next) => {
  const auth = req.headers.authorization
  if (auth?.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(auth.split(' ')[1], getSecret())
      const user = await NguoiDung.findById(decoded.id).select('-mat_khau')
      if (user && user.trang_thai) req.user = user
    } catch {
      // token sai/hết hạn → bỏ qua, xử lý như khách
    }
  }
  next()
}

// Chỉ admin mới được dùng
export const requireAdmin = (req, res, next) => {
  if (req.user?.vai_tro !== 'admin') {
    return res.status(403).json({ message: 'Không có quyền thực hiện hành động này.' })
  }
  next()
}

// Cho phép cả nhân viên và admin
export const requireStaffOrAdmin = (req, res, next) => {
  const role = req.user?.vai_tro
  if (role === 'admin' || role === 'staff' || role === 'nhan_vien') {
    return next()
  }
  return res.status(403).json({ message: 'Không có quyền thực hiện hành động này.' })
}

// Chỉ chính user đó hoặc admin
export const protectSelf = (req, res, next) => {
  if (req.user._id.toString() === req.params.id || req.user.vai_tro === 'admin') {
    return next()
  }
  res.status(403).json({ message: 'Bạn không có quyền thực hiện hành động này.' })
};