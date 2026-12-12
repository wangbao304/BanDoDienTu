import crypto from 'crypto'
import https from 'https'
import DonHang from '../models/DonHang.js'
import { AppError } from '../utils/appError.js'
import { taoDon, thongBaoDatHang } from './donHangService.js'

const MOMO_KEYS = ['MOMO_PARTNER_CODE', 'MOMO_ACCESS_KEY', 'MOMO_SECRET_KEY', 'MOMO_API_URL', 'MOMO_REDIRECT_URL', 'MOMO_IPN_URL']

function momoConfig() {
  const thieu = MOMO_KEYS.filter((k) => !process.env[k])
  if (thieu.length) throw new AppError(`Chưa cấu hình MoMo: thiếu ${thieu.join(', ')}`, 500)
  return process.env
}

// Ký HMAC SHA256: nối các trường theo thứ tự a-z như tài liệu MoMo yêu cầu
const sign = (fields, secret) =>
  crypto.createHmac('sha256', secret)
    .update(Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('&'))
    .digest('hex')

// Gọi API MoMo bằng https của Node (giống bản cũ đã chạy ổn với MoMo; fetch bị MoMo trả về trang HTML).
// Để trong object để test có thể thay bằng hàm giả: mock.method(momoHttp, 'post', ...)
export const momoHttp = {
  post(url, body) {
    const data = JSON.stringify(body)
    const { hostname, pathname } = new URL(url)
    return new Promise((resolve, reject) => {
      const req = https.request(
        { hostname, path: pathname, method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } },
        (res) => {
          let text = ''
          res.on('data', (c) => { text += c })
          res.on('end', () => resolve({ status: res.statusCode, text }))
        }
      )
      req.on('error', reject)
      req.end(data)
    })
  },
}

async function requestMomo(url, body) {
  let res
  try {
    res = await momoHttp.post(url, body)
    return JSON.parse(res.text)
  } catch (err) {
    console.error('MoMo lỗi:', err.message, res?.status, res?.text?.slice(0, 500))
    const chiTiet = res ? `HTTP ${res.status}: ${res.text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150)}` : err.message
    if (res?.status === 403) {
      // MoMo sandbox chỉ nhận IP Việt Nam: chạy trên Vercel (ngoài VN) bị chặn, chạy local thì được
      throw new AppError('MoMo sandbox chỉ nhận yêu cầu từ máy chủ ở Việt Nam. Vui lòng chọn phương thức khác.', 503)
    }
    throw new AppError(`Không gọi được MoMo (${chiTiet})`, 502)
  }
}

// B1: tạo đơn "chờ thanh toán" với số tiền server tự tính, rồi xin MoMo link thanh toán
export async function createPayment(orderData) {
  const env = momoConfig()
  const donHang = await taoDon(orderData, { phuong_thuc_tt: 'momo', trang_thai: 'cho_thanh_toan' })

  const fields = {
    accessKey: env.MOMO_ACCESS_KEY,
    amount: donHang.tien_thanh_toan,
    extraData: '',
    ipnUrl: env.MOMO_IPN_URL,
    orderId: donHang.ma_don_hang,
    orderInfo: `Thanh toán đơn hàng ${donHang.ma_don_hang}`,
    partnerCode: env.MOMO_PARTNER_CODE,
    redirectUrl: env.MOMO_REDIRECT_URL,
    requestId: donHang.ma_don_hang,
    requestType: 'payWithMethod',
  }
  try {
    const momoRes = await requestMomo(env.MOMO_API_URL, {
      ...fields, signature: sign(fields, env.MOMO_SECRET_KEY), lang: 'vi',
    })
    if (momoRes.resultCode !== 0) throw new AppError(momoRes.message || 'MoMo từ chối yêu cầu', 400)
    return { payUrl: momoRes.payUrl, ma_don_hang: donHang.ma_don_hang, don_hang_id: donHang._id }
  } catch (err) {
    await DonHang.findByIdAndDelete(donHang._id) // MoMo lỗi => bỏ đơn tạm
    throw err
  }
}

// B2: MoMo báo kết quả. Cùng một hàm cho cả 2 đường:
//  - IPN: MoMo server gọi thẳng /api/momo/ipn
//  - Redirect: trình duyệt quay về /thanh-toan/ket-qua?..., trang đó gửi lại query lên /api/momo/xac-nhan
// Cả hai đều có chữ ký với cùng công thức, nên kiểm chữ ký là đủ để tin kết quả.
export async function xuLyKetQua(p) {
  const env = momoConfig()
  const fields = {
    accessKey: env.MOMO_ACCESS_KEY,
    amount: p.amount, extraData: p.extraData, message: p.message,
    orderId: p.orderId, orderInfo: p.orderInfo, orderType: p.orderType,
    partnerCode: env.MOMO_PARTNER_CODE, payType: p.payType, requestId: p.requestId,
    responseTime: p.responseTime, resultCode: p.resultCode, transId: p.transId,
  }
  if (sign(fields, env.MOMO_SECRET_KEY) !== p.signature) throw new AppError('Chữ ký không hợp lệ', 400)

  const donHang = await DonHang.findOne({ ma_don_hang: p.orderId })
  if (!donHang) throw new AppError('Không tìm thấy đơn hàng', 404)
  if (Number(p.amount) !== donHang.tien_thanh_toan) throw new AppError('Số tiền không khớp với đơn hàng', 400)

  // Chỉ đổi trạng thái khi đơn còn "chờ thanh toán" => IPN và redirect đến 2 lần cũng chỉ xử lý 1 lần
  const thanhCong = Number(p.resultCode) === 0
  const updated = await DonHang.findOneAndUpdate(
    { _id: donHang._id, trang_thai: 'cho_thanh_toan' },
    { trang_thai: thanhCong ? 'cho_xac_nhan' : 'huy' },
    { new: true }
  )
  if (updated && thanhCong) await thongBaoDatHang(updated)

  const ketQua = updated || donHang
  return { ma_don_hang: ketQua.ma_don_hang, trang_thai: ketQua.trang_thai, tien_thanh_toan: ketQua.tien_thanh_toan }
}
