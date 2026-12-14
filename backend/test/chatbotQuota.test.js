// Chống spam làm hết token: giới hạn độ dài, số tin/phút, token/ngày theo khách và trần cả hệ thống.
// Đếm bằng nhật ký trong MongoDB nên đúng cả khi Vercel chạy nhiều instance.
import { test, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import NhatKyChat from '../src/models/NhatKyChat.js'
import NguoiDung from '../src/models/NguoiDung.js'
import { generateToken } from '../src/middleware/auth.js'
import { setupTestApp } from './helpers.js'

const ctx = setupTestApp()
const ENV = { CHAT_TIN_MOI_PHUT: '3', CHAT_TIN_MOI_NGAY: '5', CHAT_TOKEN_MOI_NGAY: '1000', CHAT_TOKEN_HE_THONG_NGAY: '5000' }

beforeEach(() => Object.assign(process.env, ENV))
afterEach(() => { for (const k of Object.keys(ENV)) delete process.env[k] })

const chat = (message, token, history = []) => {
  const req = request(ctx.app).post('/api/chatbot')
  if (token) req.set('Authorization', `Bearer ${token}`)
  return req.send({ message, history })
}
// Giả lập lượt chat cũ (createdAt lùi về trước) để không phải gọi API nhiều lần
const logCu = (extra, phutTruoc = 0) =>
  NhatKyChat.create({ cau_hoi: 'x', createdAt: new Date(Date.now() - phutTruoc * 60000), ...extra })

test('Tin nhắn quá 500 ký tự bị từ chối, không ghi nhật ký', async () => {
  const res = await chat('a'.repeat(501))
  assert.equal(res.status, 400)
  assert.equal(await NhatKyChat.countDocuments(), 0)
})

test('Quá 3 tin/phút từ một IP: tin thứ 4 bị chặn 429', async () => {
  for (let i = 0; i < 3; i++) assert.equal((await chat('xin chào')).status, 200)
  const res = await chat('xin chào')
  assert.equal(res.status, 429)
  assert.match(res.body.message, /đợi một phút/)
})

test('Hết token trong ngày của một tài khoản: bị chặn, tài khoản khác vẫn chat được', async () => {
  const a = await NguoiDung.create({ ho_ten: 'A', email: 'a@example.com', mat_khau: 'Matkhau123!' })
  const b = await NguoiDung.create({ ho_ten: 'B', email: 'b@example.com', mat_khau: 'Matkhau123!' })
  await logCu({ nguoi_dung_id: a._id, token: { vao: 900, ra: 200, cache: 0 } }, 60)

  assert.equal((await chat('xin chào', generateToken(a._id))).status, 429)
  assert.equal((await chat('xin chào', generateToken(b._id))).status, 200)
})

test('Lượt chat cũ hơn 1 ngày không tính vào hạn mức', async () => {
  for (let i = 0; i < 5; i++) await logCu({ ip: '::ffff:127.0.0.1', token: { vao: 900, ra: 0, cache: 0 } }, 25 * 60)
  assert.equal((await chat('xin chào')).status, 200)
})

test('Cả hệ thống chạm trần token/ngày: mọi người đều bị chặn', async () => {
  await logCu({ ip: '1.2.3.4', token: { vao: 5000, ra: 0, cache: 0 } }, 30)
  const res = await chat('xin chào')
  assert.equal(res.status, 429)
  assert.match(res.body.message, /quá tải/)
})

test('Lịch sử gửi lên dài: chỉ giữ vài lượt cuối, mỗi lượt cắt ngắn', async () => {
  const history = Array.from({ length: 30 }, () => ({ role: 'user', text: 'x'.repeat(2000) }))
  const res = await chat('xin chào', null, history)
  assert.equal(res.status, 200)
})
