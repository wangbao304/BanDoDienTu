import { test, mock, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { chat } from '../src/services/adminAI/index.js'
import { setupTestApp, sampleOrder, taoSanPham } from './helpers.js'

const ctx = setupTestApp()
afterEach(() => mock.restoreAll())

// Giả lập Groq: ghi lại prompt gửi đi, trả về câu cố định
function mockGroq() {
  return mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: 'ok' } }] }),
  }))
}
const sentPrompt = (fetchMock) => JSON.parse(fetchMock.mock.calls[0].arguments[1].body).messages[0].content

test('AI admin: prompt có số liệu thật (đơn, doanh thu, bán chạy, sắp hết hàng)', async () => {
  process.env.GROQ_API_KEY = 'test'
  const sp = await taoSanPham({ ten_san_pham: 'ESP32', gia_ban: 100000, so_luong_ton: 3 })
  await request(ctx.app).post('/api/don-hang').send(sampleOrder(sp._id))
  const groq = mockGroq()

  const res = await chat({ message: 'Doanh thu tháng này thế nào?' })

  assert.equal(res.reply, 'ok')
  const prompt = sentPrompt(groq)
  assert.match(prompt, /Tổng đơn tất cả thời gian: 1/)
  assert.match(prompt, /Tháng này: 230\.000đ/)
  assert.match(prompt, /ESP32 \(.*\): 2 cái đã bán/)
  assert.match(prompt, /ESP32 \(.*\): còn 3/)
  assert.doesNotMatch(prompt, /GIÁ CAO NHẤT/)
})

test('AI admin: hỏi sản phẩm đắt nhất thì thêm bảng xếp hạng giá', async () => {
  process.env.GROQ_API_KEY = 'test'
  await taoSanPham({ ten_san_pham: 'Raspberry Pi 5', gia_ban: 2500000 })
  await taoSanPham({ ten_san_pham: 'Điện trở', gia_ban: 500 })
  const groq = mockGroq()

  await chat({ message: 'Sản phẩm nào giá cao nhất?' })

  const prompt = sentPrompt(groq)
  assert.match(prompt, /GIÁ CAO NHẤT[\s\S]*- Raspberry Pi 5 .*2\.500\.000đ[\s\S]*- Điện trở/)
})
