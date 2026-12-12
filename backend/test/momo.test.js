import { test, mock, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import DonHang from '../src/models/DonHang.js'
import { momoHttp } from '../src/services/momoService.js'
import ThongBao from '../src/models/ThongBao.js'
import { setupTestApp, sampleOrder, signIpn, taoSanPham } from './helpers.js'

const ctx = setupTestApp()

// Giả lập API MoMo: thay momoHttp.post bằng hàm trả về kết quả định sẵn
const mockMomo = (momoResponse) =>
  mock.method(momoHttp, 'post', async () => ({ status: 200, text: JSON.stringify(momoResponse) }))

afterEach(() => mock.restoreAll())

// Tạo đơn MoMo thành công (2 x 100.000đ + 30.000đ ship = 230.000đ)
async function createMomoOrder(overrides) {
  const sp = await taoSanPham()
  mockMomo({ resultCode: 0, payUrl: 'https://test-payment.momo.vn/pay/abc' })
  return request(ctx.app).post('/api/momo/create').send(sampleOrder(sp._id, overrides))
}

const ketQua = (orderId, resultCode, amount = 230000) => signIpn({
  orderId, resultCode, amount, extraData: '', message: 'ok',
  requestId: orderId, orderInfo: 'Thanh toan don hang', orderType: 'momo_wallet',
  transId: 123456, payType: 'qr', responseTime: Date.now(),
})

test('Tạo thanh toán MoMo: số tiền gửi MoMo do server tính, đơn chờ thanh toán', async () => {
  const res = await createMomoOrder({ tien_thanh_toan: 1000 }) // client gửi số tiền giả

  assert.equal(res.status, 200)
  assert.equal(res.body.payUrl, 'https://test-payment.momo.vn/pay/abc')

  const saved = await DonHang.findById(res.body.don_hang_id)
  assert.equal(saved.trang_thai, 'cho_thanh_toan')
  assert.equal(saved.phuong_thuc_tt, 'momo')

  const sent = momoHttp.post.mock.calls[0].arguments[1]
  assert.equal(sent.amount, 230000)
  assert.equal(sent.orderId, saved.ma_don_hang)
  assert.match(sent.signature, /^[a-f0-9]{64}$/)
})

test('MoMo từ chối: trả 400 và xóa đơn vừa tạo', async () => {
  const sp = await taoSanPham()
  mockMomo({ resultCode: 1001, message: 'Giao dịch bị từ chối' })

  const res = await request(ctx.app).post('/api/momo/create').send(sampleOrder(sp._id))

  assert.equal(res.status, 400)
  assert.equal(res.body.message, 'Giao dịch bị từ chối')
  assert.equal(await DonHang.countDocuments(), 0)
})

test('Thiếu cấu hình MoMo: báo rõ biến môi trường còn thiếu', async () => {
  const sp = await taoSanPham()
  const old = process.env.MOMO_SECRET_KEY
  delete process.env.MOMO_SECRET_KEY
  try {
    const res = await request(ctx.app).post('/api/momo/create').send(sampleOrder(sp._id))
    assert.equal(res.status, 500)
    assert.match(res.body.message, /MOMO_SECRET_KEY/)
  } finally {
    process.env.MOMO_SECRET_KEY = old
  }
})

test('IPN thành công: đơn chuyển sang chờ xác nhận và khách nhận thông báo', async () => {
  const { body } = await createMomoOrder({ nguoi_dung_id: '64b000000000000000000001' })

  const res = await request(ctx.app).post('/api/momo/ipn').send(ketQua(body.ma_don_hang, 0))

  assert.equal(res.status, 204)
  assert.equal((await DonHang.findById(body.don_hang_id)).trang_thai, 'cho_xac_nhan')
  assert.equal(await ThongBao.countDocuments(), 1)
})

test('IPN thất bại: đơn bị hủy', async () => {
  const { body } = await createMomoOrder()

  await request(ctx.app).post('/api/momo/ipn').send(ketQua(body.ma_don_hang, 1006))

  assert.equal((await DonHang.findById(body.don_hang_id)).trang_thai, 'huy')
})

test('IPN sai chữ ký: trả 400 và không đổi trạng thái đơn', async () => {
  const { body } = await createMomoOrder()
  const fake = { ...ketQua(body.ma_don_hang, 0), signature: 'chu-ky-gia-mao' }

  const res = await request(ctx.app).post('/api/momo/ipn').send(fake)

  assert.equal(res.status, 400)
  assert.equal((await DonHang.findById(body.don_hang_id)).trang_thai, 'cho_thanh_toan')
})

test('IPN số tiền không khớp đơn: trả 400, đơn vẫn chờ thanh toán', async () => {
  const { body } = await createMomoOrder()

  const res = await request(ctx.app).post('/api/momo/ipn').send(ketQua(body.ma_don_hang, 0, 1000))

  assert.equal(res.status, 400)
  assert.equal((await DonHang.findById(body.don_hang_id)).trang_thai, 'cho_thanh_toan')
})

test('Trang kết quả xác nhận được đơn kể cả khi IPN không tới (query dạng chuỗi)', async () => {
  const { body } = await createMomoOrder()
  // Query trên URL redirect: mọi giá trị đều là chuỗi
  const query = Object.fromEntries(Object.entries(ketQua(body.ma_don_hang, 0)).map(([k, v]) => [k, String(v)]))

  const res = await request(ctx.app).post('/api/momo/xac-nhan').send(query)

  assert.equal(res.status, 200)
  assert.equal(res.body.trang_thai, 'cho_xac_nhan')
  assert.equal(res.body.tien_thanh_toan, 230000)
})

test('IPN và trang kết quả cùng tới: chỉ xử lý 1 lần, không gửi thông báo trùng', async () => {
  const { body } = await createMomoOrder({ nguoi_dung_id: '64b000000000000000000001' })
  const kq = ketQua(body.ma_don_hang, 0)

  await request(ctx.app).post('/api/momo/ipn').send(kq)
  const res = await request(ctx.app).post('/api/momo/xac-nhan').send(kq)

  assert.equal(res.body.trang_thai, 'cho_xac_nhan')
  assert.equal(await ThongBao.countDocuments(), 1)
})

test('MoMo trả về không phải JSON (bị chặn/sai URL): báo lỗi rõ và xóa đơn tạm', async () => {
  const sp = await taoSanPham()
  mock.method(momoHttp, 'post', async () => ({ status: 500, text: '<html><body>Request Rejected</body></html>' }))

  const res = await request(ctx.app).post('/api/momo/create').send(sampleOrder(sp._id))

  assert.equal(res.status, 502)
  assert.match(res.body.message, /HTTP 500: Request Rejected/)
  assert.equal(await DonHang.countDocuments(), 0)
})

test('MoMo chặn IP (403): báo dễ hiểu cho khách, không lưu đơn', async () => {
  const sp = await taoSanPham()
  mock.method(momoHttp, 'post', async () => ({ status: 403, text: '<html>403 Forbidden nginx</html>' }))

  const res = await request(ctx.app).post('/api/momo/create').send(sampleOrder(sp._id))

  assert.equal(res.status, 503)
  assert.match(res.body.message, /Việt Nam/)
  assert.equal(await DonHang.countDocuments(), 0)
})
