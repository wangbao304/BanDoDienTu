import { test } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import DonHang from '../src/models/DonHang.js'
import NguoiDung from '../src/models/NguoiDung.js'
import DanhGia from '../src/models/DanhGia.js'
import { generateToken } from '../src/middleware/auth.js'
import { setupTestApp, taoSanPham } from './helpers.js'

const ctx = setupTestApp()

const taoUser = (vai_tro, email) => NguoiDung.create({ ho_ten: vai_tro, email, mat_khau: 'Matkhau123!', vai_tro })

// Tạo đơn trực tiếp trong DB với ngày tạo tùy ý
const taoDon = (nguoi_dung_id, sp, so_luong, trang_thai = 'da_giao', createdAt = new Date()) =>
  DonHang.collection.insertOne({
    ma_don_hang: 'DH' + Math.random(), nguoi_dung_id, trang_thai, createdAt, updatedAt: createdAt,
    dia_chi_giao: 'HCM', phuong_thuc_tt: 'cod', tong_tien: sp.gia_ban * so_luong, tien_thanh_toan: sp.gia_ban * so_luong,
    chi_tiet: [{ san_pham_id: sp._id, so_luong, don_gia: sp.gia_ban }],
  })

test('Dashboard trả số liệu thật: doanh thu, khách quay lại, SP bán chạy kèm điểm đánh giá', async () => {
  const admin = await taoUser('admin', 'admin@example.com')
  const a = await taoUser('customer', 'a@example.com')
  const b = await taoUser('customer', 'b@example.com')
  const sp = await taoSanPham({ gia_ban: 100000 })
  await taoDon(a._id, sp, 2)
  await taoDon(a._id, sp, 1)
  await taoDon(b._id, sp, 1)
  await taoDon(b._id, sp, 5, 'huy') // đơn hủy không được tính
  await taoDon(b._id, sp, 1, 'da_giao', new Date(Date.now() - 60 * 864e5)) // ngoài 30 ngày
  await DanhGia.create({ nguoi_dung_id: a._id, san_pham_id: sp._id, diem_danh_gia: 4 })
  await DanhGia.create({ nguoi_dung_id: b._id, san_pham_id: sp._id, diem_danh_gia: 5 })

  const res = await request(ctx.app).get('/api/thong-ke/dashboard').set('Authorization', `Bearer ${generateToken(admin._id)}`)

  assert.equal(res.status, 200)
  assert.equal(res.body.ordersCount, 4)
  assert.equal(res.body.usersCount, 2)
  assert.equal(res.body.revenue, 500000)
  assert.equal(res.body.viewsCount, undefined) // không còn số giả
  assert.equal(res.body.doanhThuNgay.length, 30)
  assert.equal(res.body.doanhThuNgay.reduce((s, d) => s + d.doanh_thu, 0), 400000)
  assert.equal(res.body.doanhThuNgay.at(-1).doanh_thu, 400000) // tất cả rơi vào hôm nay
  assert.equal(res.body.soDonTheoThu.reduce((s, n) => s + n, 0), 3)
  assert.equal(res.body.khachDaMua, 2)
  assert.equal(res.body.khachQuayLai, 2)
  assert.equal(res.body.sanPhamBanChay[0].da_ban, 5)
  assert.equal(res.body.sanPhamBanChay[0].diem_danh_gia, 4.5)
})

test('Dashboard: khách hàng thường không được xem', async () => {
  const kh = await taoUser('customer', 'kh@example.com')
  const res = await request(ctx.app).get('/api/thong-ke/dashboard').set('Authorization', `Bearer ${generateToken(kh._id)}`)
  assert.equal(res.status, 403)
})

test('Dashboard: nhân viên được xem', async () => {
  const nv = await taoUser('staff', 'nv@example.com')
  const res = await request(ctx.app).get('/api/thong-ke/dashboard').set('Authorization', `Bearer ${generateToken(nv._id)}`)
  assert.equal(res.status, 200)
  assert.equal(res.body.khachDaMua, 0)
})
