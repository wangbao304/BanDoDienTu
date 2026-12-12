import { test } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import DonHang from '../src/models/DonHang.js'
import NguoiDung from '../src/models/NguoiDung.js'
import { generateToken } from '../src/middleware/auth.js'
import { setupTestApp, sampleOrder, taoSanPham } from './helpers.js'

const ctx = setupTestApp()

async function taoKhach(email = 'khach@example.com') {
  const user = await NguoiDung.create({ ho_ten: 'Khách', email, mat_khau: 'Matkhau123!' })
  return { user, token: generateToken(user._id) }
}

async function datDon(userId, trang_thai) {
  const sp = await taoSanPham()
  const res = await request(ctx.app).post('/api/don-hang').send(sampleOrder(sp._id, { nguoi_dung_id: userId }))
  if (trang_thai) await DonHang.updateOne({ _id: res.body._id }, { trang_thai })
  return res.body._id
}

const huy = (id, token) => request(ctx.app).put(`/api/don-hang/${id}/huy`).set('Authorization', `Bearer ${token}`)

test('Khách hủy đơn đang chờ xác nhận: đơn chuyển sang đã hủy', async () => {
  const { user, token } = await taoKhach()
  const id = await datDon(user._id)

  const res = await huy(id, token)

  assert.equal(res.status, 200)
  assert.equal((await DonHang.findById(id)).trang_thai, 'huy')
})

test('Đơn đang giao: không cho hủy', async () => {
  const { user, token } = await taoKhach()
  const id = await datDon(user._id, 'dang_giao')

  const res = await huy(id, token)

  assert.equal(res.status, 400)
  assert.equal((await DonHang.findById(id)).trang_thai, 'dang_giao')
})

test('Không hủy được đơn của người khác', async () => {
  const chu = await taoKhach('chu@example.com')
  const nguoiKhac = await taoKhach('khac@example.com')
  const id = await datDon(chu.user._id)

  const res = await huy(id, nguoiKhac.token)

  assert.equal(res.status, 403)
  assert.equal((await DonHang.findById(id)).trang_thai, 'cho_xac_nhan')
})

test('Chưa đăng nhập: không hủy được', async () => {
  const { user } = await taoKhach()
  const id = await datDon(user._id)

  const res = await request(ctx.app).put(`/api/don-hang/${id}/huy`)

  assert.equal(res.status, 401)
})
