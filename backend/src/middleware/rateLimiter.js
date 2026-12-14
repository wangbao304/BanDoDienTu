import rateLimit from 'express-rate-limit'

// 1. Giới hạn toàn cục: 200 req / 15 phút / IP
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Quá nhiều yêu cầu. Vui lòng thử lại sau.' },
})

// 2. Đăng nhập / đăng ký: 10 lần / 15 phút / IP (chặn brute-force + CPU abuse)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau 15 phút.' },
})

// 3. Quên mật khẩu: 5 lần / 15 phút / IP (chặn spam email)
export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Quá nhiều yêu cầu đặt lại mật khẩu. Vui lòng thử lại sau.' },
})

// 4. Chatbot AI: 20 tin / 15 phút / IP. Lớp chặn nhanh trong RAM của từng instance;
//    hạn mức chính (tin/phút, tin/ngày, token/ngày) đếm bằng MongoDB ở services/chatbot/quota.js
export const chatbotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Bạn đã gửi quá nhiều tin nhắn. Vui lòng thử lại sau.' },
})

// 5. Đặt hàng: 30 lần / 15 phút / IP (chặn spam đơn hàng)
export const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Quá nhiều yêu cầu. Vui lòng thử lại sau.' },
})
