import nodemailer from 'nodemailer'

// Tạo transporter (lazy init để tránh lỗi khi chưa cấu hình)
let _transporter = null

function getTransporter() {
  if (_transporter) return _transporter
  _transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false, // TLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  })
  return _transporter
}

// Đọc env lúc gọi (không chốt giá trị lúc import)
const getFrom = () => `"TechParts" <${process.env.EMAIL_USER}>`
const BRAND_COLOR = '#2563eb'
const getSiteUrl = () => process.env.SITE_URL || 'http://localhost:3000'

// ── Layout chung ─────────────────────────────────────────────────────────────
function layout(title, bodyHtml) {
  return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <!-- Header -->
        <tr>
          <td style="background:${BRAND_COLOR};padding:24px 32px;">
            <h1 style="margin:0;color:#fff;font-size:22px;letter-spacing:1px;">⚡ TechParts</h1>
            <p style="margin:4px 0 0;color:#bfdbfe;font-size:13px;">Linh kiện điện tử chất lượng cao</p>
          </td>
        </tr>
        <!-- Body -->
        <tr><td style="padding:32px;">${bodyHtml}</td></tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f9fafb;padding:20px 32px;border-top:1px solid #e5e7eb;">
            <p style="margin:0;color:#9ca3af;font-size:12px;text-align:center;">
              © ${new Date().getFullYear()} TechParts · <a href="${getSiteUrl()}" style="color:${BRAND_COLOR};text-decoration:none;">Truy cập website</a>
              <br/>Email này được gửi tự động, vui lòng không trả lời.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

// ── Hàm gửi email cốt lõi ────────────────────────────────────────────────────
async function sendMail({ to, subject, html }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error('Thiếu EMAIL_USER hoặc EMAIL_PASS trong biến môi trường')
  }
  // Không nuốt lỗi: để nơi gọi tự quyết định (await + try/catch hoặc .catch)
  await getTransporter().sendMail({ from: getFrom(), to, subject, html })
  console.log(`[Email] Đã gửi "${subject}" → ${to}`)
}

// ── 1. Email chào mừng đăng ký ───────────────────────────────────────────────
export async function sendWelcomeEmail({ email, ho_ten }) {
  const body = `
    <h2 style="color:#111827;margin:0 0 16px;">Chào mừng bạn đến với TechParts! 🎉</h2>
    <p style="color:#374151;line-height:1.6;">Xin chào <strong>${ho_ten}</strong>,</p>
    <p style="color:#374151;line-height:1.6;">
      Tài khoản của bạn đã được tạo thành công. Bạn có thể bắt đầu mua sắm hàng nghìn linh kiện điện tử chất lượng cao ngay bây giờ.
    </p>
    <div style="margin:24px 0;text-align:center;">
      <a href="${getSiteUrl()}/san-pham" style="background:${BRAND_COLOR};color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block;">
        Khám phá sản phẩm
      </a>
    </div>
    <p style="color:#6b7280;font-size:13px;">Nếu bạn không thực hiện đăng ký này, hãy bỏ qua email này.</p>
  `
  await sendMail({
    to: email,
    subject: '🎉 Chào mừng bạn đến với TechParts!',
    html: layout('Chào mừng đến với TechParts', body),
  })
}

// ── 2. Email xác nhận đặt hàng ───────────────────────────────────────────────
export async function sendOrderConfirmationEmail({ email, ho_ten, donHang }) {
  const { ma_don_hang, chi_tiet = [], tong_tien, giam_gia, tien_thanh_toan, dia_chi_giao, phuong_thuc_tt } = donHang

  const itemRows = chi_tiet.map(item => {
    const ten = item.san_pham_id?.ten_san_pham || 'Sản phẩm'
    const gia = item.don_gia?.toLocaleString('vi-VN') || '0'
    return `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #f3f4f6;color:#374151;">${ten}</td>
        <td style="padding:10px 0;border-bottom:1px solid #f3f4f6;color:#374151;text-align:center;">${item.so_luong}</td>
        <td style="padding:10px 0;border-bottom:1px solid #f3f4f6;color:#374151;text-align:right;">${gia}đ</td>
      </tr>`
  }).join('')

  const ptMap = { momo: 'Ví MoMo', cod: 'Thanh toán khi nhận hàng', bank: 'Chuyển khoản ngân hàng' }
  const ptLabel = ptMap[phuong_thuc_tt] || phuong_thuc_tt

  const body = `
    <h2 style="color:#111827;margin:0 0 8px;">Đặt hàng thành công! ✅</h2>
    <p style="color:#374151;line-height:1.6;">Xin chào <strong>${ho_ten}</strong>,</p>
    <p style="color:#374151;line-height:1.6;">Đơn hàng <strong style="color:${BRAND_COLOR};">${ma_don_hang}</strong> của bạn đã được tiếp nhận và đang chờ xác nhận.</p>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
      <thead>
        <tr style="background:#f9fafb;">
          <th style="padding:10px 0;text-align:left;color:#6b7280;font-size:13px;font-weight:600;">Sản phẩm</th>
          <th style="padding:10px 0;text-align:center;color:#6b7280;font-size:13px;font-weight:600;">SL</th>
          <th style="padding:10px 0;text-align:right;color:#6b7280;font-size:13px;font-weight:600;">Đơn giá</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">
      ${giam_gia > 0 ? `
      <tr>
        <td style="padding:4px 0;color:#6b7280;">Tạm tính:</td>
        <td style="padding:4px 0;text-align:right;color:#374151;">${tong_tien?.toLocaleString('vi-VN')}đ</td>
      </tr>
      <tr>
        <td style="padding:4px 0;color:#10b981;">Giảm giá:</td>
        <td style="padding:4px 0;text-align:right;color:#10b981;">-${giam_gia?.toLocaleString('vi-VN')}đ</td>
      </tr>` : ''}
      <tr>
        <td style="padding:8px 0;color:#111827;font-weight:bold;font-size:15px;border-top:2px solid #e5e7eb;">Tổng thanh toán:</td>
        <td style="padding:8px 0;text-align:right;color:${BRAND_COLOR};font-weight:bold;font-size:15px;border-top:2px solid #e5e7eb;">${tien_thanh_toan?.toLocaleString('vi-VN')}đ</td>
      </tr>
    </table>

    <div style="background:#f9fafb;border-radius:6px;padding:16px;margin:20px 0;">
      <p style="margin:0 0 6px;color:#374151;"><strong>Địa chỉ giao hàng:</strong> ${dia_chi_giao}</p>
      <p style="margin:0;color:#374151;"><strong>Phương thức thanh toán:</strong> ${ptLabel}</p>
    </div>

    <div style="text-align:center;margin-top:24px;">
      <a href="${getSiteUrl()}/tai-khoan?tab=donhang" style="background:${BRAND_COLOR};color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block;">
        Xem đơn hàng
      </a>
    </div>
  `
  await sendMail({
    to: email,
    subject: `✅ Xác nhận đơn hàng ${ma_don_hang}`,
    html: layout('Xác nhận đặt hàng', body),
  })
}

// ── 3. Email cập nhật trạng thái đơn hàng ───────────────────────────────────
const TRANG_THAI_INFO = {
  dang_xu_ly:  { icon: '🔄', label: 'Đang xử lý',          color: '#f59e0b', desc: 'Đơn hàng của bạn đang được xử lý.' },
  cho_xac_nhan:{ icon: '⏳', label: 'Chờ xác nhận',         color: '#f59e0b', desc: 'Chúng tôi đã nhận được đơn hàng và đang xác nhận.' },
  dang_giao:   { icon: '🚚', label: 'Đang giao hàng',       color: '#3b82f6', desc: 'Đơn hàng của bạn đang trên đường giao đến.' },
  da_giao:     { icon: '✅', label: 'Đã giao thành công',   color: '#10b981', desc: 'Đơn hàng đã được giao. Cảm ơn bạn đã mua sắm tại TechParts!' },
  huy:         { icon: '❌', label: 'Đã hủy',               color: '#ef4444', desc: 'Đơn hàng của bạn đã bị hủy.' },
}

export async function sendOrderStatusEmail({ email, ho_ten, ma_don_hang, trang_thai }) {
  const info = TRANG_THAI_INFO[trang_thai]
  if (!info) return

  const body = `
    <h2 style="color:#111827;margin:0 0 8px;">${info.icon} Cập nhật đơn hàng</h2>
    <p style="color:#374151;line-height:1.6;">Xin chào <strong>${ho_ten}</strong>,</p>
    <p style="color:#374151;line-height:1.6;">Trạng thái đơn hàng <strong style="color:${BRAND_COLOR};">${ma_don_hang}</strong> đã được cập nhật:</p>

    <div style="background:#f9fafb;border-left:4px solid ${info.color};border-radius:4px;padding:16px 20px;margin:20px 0;">
      <p style="margin:0;font-size:16px;font-weight:bold;color:${info.color};">${info.icon} ${info.label}</p>
      <p style="margin:8px 0 0;color:#374151;">${info.desc}</p>
    </div>

    <div style="text-align:center;margin-top:24px;">
      <a href="${getSiteUrl()}/tai-khoan?tab=donhang" style="background:${BRAND_COLOR};color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block;">
        Xem chi tiết đơn hàng
      </a>
    </div>
  `
  await sendMail({
    to: email,
    subject: `${info.icon} Đơn hàng ${ma_don_hang} — ${info.label}`,
    html: layout('Cập nhật trạng thái đơn hàng', body),
  })
}

// ── 4. Email quên mật khẩu ───────────────────────────────────────────────────
export async function sendPasswordResetEmail({ email, ho_ten, resetToken }) {
  const resetUrl = `${getSiteUrl()}/dat-lai-mat-khau?token=${resetToken}`

  const body = `
    <h2 style="color:#111827;margin:0 0 8px;">Đặt lại mật khẩu 🔐</h2>
    <p style="color:#374151;line-height:1.6;">Xin chào <strong>${ho_ten}</strong>,</p>
    <p style="color:#374151;line-height:1.6;">
      Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Nhấn nút bên dưới để tạo mật khẩu mới:
    </p>

    <div style="text-align:center;margin:28px 0;">
      <a href="${resetUrl}" style="background:${BRAND_COLOR};color:#fff;padding:14px 32px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block;font-size:15px;">
        Đặt lại mật khẩu
      </a>
    </div>

    <div style="background:#fef3c7;border-radius:6px;padding:14px 18px;margin:20px 0;">
      <p style="margin:0;color:#92400e;font-size:13px;">
        ⚠️ Link này chỉ có hiệu lực trong <strong>15 phút</strong>. Sau đó bạn cần yêu cầu lại.
      </p>
    </div>

    <p style="color:#9ca3af;font-size:13px;line-height:1.6;">
      Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này. Tài khoản của bạn vẫn an toàn.
    </p>
  `
  await sendMail({
    to: email,
    subject: '🔐 Đặt lại mật khẩu TechParts',
    html: layout('Đặt lại mật khẩu', body),
  })
}