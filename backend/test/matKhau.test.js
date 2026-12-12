import { test } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import NguoiDung from '../src/models/NguoiDung.js'
import { setupTestApp } from './helpers.js'

process.env.JWT_SECRET = 'test_jwt_secret'
const ctx = setupTestApp()

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex')
const taoUser = () =>
  NguoiDung.create({ ho_ten: 'Bao', email: 'bao@test.vn', mat_khau: 'matkhau_cu' })

// Gắn sẵn một link đặt lại mật khẩu (giống quenMatKhau tạo) và trả về token thô
async function ganResetToken(user, hetHanSauMs = 15 * 60 * 1000) {
  const token = crypto.randomBytes(32).toString('hex')
  user.reset_token = sha256(token)
  user.reset_token_expiry = new Date(Date.now() + hetHanSauMs)
  await user.save()
  return token
}

const datLai = (body) => request(ctx.app).post('/api/nguoi-dung/dat-lai-mat-khau').send(body)

test('Quên mật khẩu: email có hay không đều trả cùng một câu (không lộ email)', async () => {
  await taoUser()
  const coThat = await request(ctx.app).post('/api/nguoi-dung/quen-mat-khau').send({ email: 'BAO@test.vn' })
  const khongCo = await request(ctx.app).post('/api/nguoi-dung/quen-mat-khau').send({ email: 'ai@test.vn' })

  assert.equal(coThat.status, 200)
  assert.deepEqual(coThat.body, khongCo.body)

  const user = await NguoiDung.findOne({ email: 'bao@test.vn' })
  assert.equal(user.reset_token.length, 64) // DB chỉ lưu hash SHA-256, không lưu token thô
  assert.ok(user.reset_token_expiry > new Date())
})

test('Đặt lại mật khẩu: đúng token thì đổi được, link chỉ dùng một lần', async () => {
  const user = await taoUser()
  const token = await ganResetToken(user)

  const res = await datLai({ token, mat_khau_moi: 'matkhau_moi' })
  assert.equal(res.status, 200)

  const login = await request(ctx.app).post('/api/nguoi-dung/dang-nhap')
    .send({ email: 'bao@test.vn', mat_khau: 'matkhau_moi' })
  assert.equal(login.status, 200)

  const lanHai = await datLai({ token, mat_khau_moi: 'matkhau_khac' })
  assert.equal(lanHai.status, 400)
})

test('Đặt lại mật khẩu: token hết hạn bị từ chối', async () => {
  const token = await ganResetToken(await taoUser(), -1000)
  const res = await datLai({ token, mat_khau_moi: 'matkhau_moi' })
  assert.equal(res.status, 400)
})

test('Đặt lại mật khẩu: token không phải chuỗi trả 400 chứ không phải 500', async () => {
  const res = await datLai({ token: { $ne: null }, mat_khau_moi: 'matkhau_moi' })
  assert.equal(res.status, 400)
})

test('Đặt lại mật khẩu: các phiên đăng nhập cũ bị đăng xuất', async () => {
  const user = await taoUser()
  // JWT cũ, cấp 1 phút trước khi đặt lại mật khẩu
  const jwtCu = jwt.sign({ id: user._id, iat: Math.floor(Date.now() / 1000) - 60 }, process.env.JWT_SECRET)
  const xemMe = (t) => request(ctx.app).get('/api/nguoi-dung/me').set('Authorization', `Bearer ${t}`)
  assert.equal((await xemMe(jwtCu)).status, 200)

  await datLai({ token: await ganResetToken(user), mat_khau_moi: 'matkhau_moi' })

  assert.equal((await xemMe(jwtCu)).status, 401)
})

test('Đổi mật khẩu thì link đặt lại mật khẩu cũ hết hiệu lực', async () => {
  const user = await taoUser()
  const token = await ganResetToken(user)

  user.mat_khau = 'doi_qua_trang_tai_khoan'
  await user.save()

  const res = await datLai({ token, mat_khau_moi: 'matkhau_moi' })
  assert.equal(res.status, 400)
})
