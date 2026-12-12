import { test } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import DonHang from '../src/models/DonHang.js'
import KhuyenMai from '../src/models/KhuyenMai.js'
import { setupTestApp, sampleOrder, taoSanPham } from './helpers.js'

const ctx = setupTestApp()
const datHang = (body) => request(ctx.app).post('/api/don-hang').send(body)

test('Đặt hàng COD: tạo đơn và lưu vào DB với trạng thái chờ xác nhận', async () => {
  const sp = await taoSanPham()
  const res = await datHang(sampleOrder(sp._id))

  assert.equal(res.status, 201)
  assert.match(res.body.ma_don_hang, /^DH\d+$/)

  const saved = await DonHang.findById(res.body._id)
  assert.equal(saved.trang_thai, 'cho_xac_nhan')
  assert.equal(saved.chi_tiet.length, 1)
})

test('Server tự tính tiền, bỏ qua giá và tổng tiền client gửi lên', async () => {
  const sp = await taoSanPham({ gia_ban: 100000 })
  const res = await datHang(sampleOrder(sp._id, {
    tien_thanh_toan: 1, tong_tien: 1,
    chi_tiet: [{ san_pham_id: sp._id, so_luong: 2, don_gia: 1 }],
  }))

  assert.equal(res.status, 201)
  assert.equal(res.body.chi_tiet[0].don_gia, 100000)
  assert.equal(res.body.tong_tien, 200000)
  assert.equal(res.body.tien_thanh_toan, 230000) // + 30.000đ ship vì dưới 500.000đ
})

test('Mã giảm giá được kiểm tra và tính lại ở server; đơn từ 500.000đ miễn ship', async () => {
  const sp = await taoSanPham({ gia_ban: 300000 })
  const now = Date.now()
  await KhuyenMai.create({
    ten_khuyen_mai: 'Giảm 10%', ma_khuyen_mai: 'GIAM10', loai_giam: 'phan_tram', gia_tri_giam: 10,
    ngay_bat_dau: new Date(now - 86400000), ngay_ket_thuc: new Date(now + 86400000),
  })

  const res = await datHang(sampleOrder(sp._id, { ma_khuyen_mai: 'giam10', giam_gia: 999999 }))

  assert.equal(res.status, 201)
  assert.equal(res.body.giam_gia, 60000)
  assert.equal(res.body.tien_thanh_toan, 540000)
})

test('Hết hàng: trả 400 và không lưu đơn', async () => {
  const sp = await taoSanPham({ so_luong_ton: 1 })
  const res = await datHang(sampleOrder(sp._id))

  assert.equal(res.status, 400)
  assert.equal(await DonHang.countDocuments(), 0)
})

test('Đặt hàng thiếu địa chỉ giao: trả 400 và không lưu đơn', async () => {
  const sp = await taoSanPham()
  const res = await datHang(sampleOrder(sp._id, { dia_chi_giao: undefined }))

  assert.equal(res.status, 400)
  assert.equal(await DonHang.countDocuments(), 0)
})

test('Xem chi tiết đơn hàng theo id', async () => {
  const sp = await taoSanPham()
  const created = await datHang(sampleOrder(sp._id))

  const res = await request(ctx.app).get(`/api/don-hang/${created.body._id}`)

  assert.equal(res.status, 200)
  assert.equal(res.body.ma_don_hang, created.body.ma_don_hang)
})
