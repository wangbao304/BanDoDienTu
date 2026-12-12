// Dùng chung cho mọi file test: MongoDB chạy trong RAM + app Express thật.
import { before, after, beforeEach } from 'node:test'
import crypto from 'node:crypto'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import SanPham from '../src/models/SanPham.js'

// Cấu hình giả cho MoMo sandbox (không gọi MoMo thật)
export const MOMO_ENV = {
  MOMO_PARTNER_CODE: 'MOMO_TEST',
  MOMO_ACCESS_KEY: 'test_access_key',
  MOMO_SECRET_KEY: 'test_secret_key',
  MOMO_API_URL: 'https://momo.test/v2/gateway/api/create',
  MOMO_REDIRECT_URL: 'http://localhost:3000/thanh-toan/ket-qua',
  MOMO_IPN_URL: 'http://localhost:5000/api/momo/ipn',
}

// Tạo sản phẩm thật trong DB (server lấy giá từ đây, không tin giá client gửi)
export const taoSanPham = (overrides = {}) => SanPham.create({
  ten_san_pham: 'Arduino Uno', ma_san_pham: 'SP' + Math.random(),
  danh_muc_id: new mongoose.Types.ObjectId(), gia_ban: 100000, so_luong_ton: 10,
  ...overrides,
})

// Đơn hàng mẫu: client chỉ gửi sản phẩm + số lượng, server tự tính tiền
export const sampleOrder = (sanPhamId, overrides = {}) => ({
  dia_chi_giao: '123 Lê Lợi, Q1, TP.HCM',
  phuong_thuc_tt: 'cod',
  chi_tiet: [{ san_pham_id: sanPhamId, so_luong: 2 }],
  ...overrides,
})

// Ký HMAC SHA256 giống cách MoMo ký callback IPN
export function signIpn(body) {
  const { MOMO_ACCESS_KEY, MOMO_PARTNER_CODE, MOMO_SECRET_KEY } = process.env
  const raw = `accessKey=${MOMO_ACCESS_KEY}&amount=${body.amount}&extraData=${body.extraData}` +
    `&message=${body.message}&orderId=${body.orderId}&orderInfo=${body.orderInfo}` +
    `&orderType=${body.orderType}&partnerCode=${MOMO_PARTNER_CODE}&payType=${body.payType}` +
    `&requestId=${body.requestId}&responseTime=${body.responseTime}` +
    `&resultCode=${body.resultCode}&transId=${body.transId}`
  return { ...body, signature: crypto.createHmac('sha256', MOMO_SECRET_KEY).update(raw).digest('hex') }
}

// Khởi động DB + app trước mọi test, xóa dữ liệu giữa các test, dọn dẹp ở cuối.
export function setupTestApp() {
  const ctx = {}
  let mongo

  before(async () => {
    mongo = await MongoMemoryServer.create()
    Object.assign(process.env, MOMO_ENV, {
      NODE_ENV: 'test',
      JWT_SECRET: 'test_jwt_secret',
      MONGODB_CONNECTIONSTRING: mongo.getUri(),
    })
    ctx.app = (await import('../server.js')).default // import sau khi đã set env
    await mongoose.connect(mongo.getUri()) // để test dùng model trực tiếp trước khi gọi API
  })

  beforeEach(() => mongoose.connection.db?.dropDatabase())

  after(async () => {
    await mongoose.disconnect()
    await mongo.stop()
  })

  return ctx
}
