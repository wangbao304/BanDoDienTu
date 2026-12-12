// Kiểm tra bộ nhận diện ý định với các câu hỏi cơ bản của khách (không cần DB, không gọi AI)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { detectIntent } from '../src/services/chatbot/intent.js'
import { buildSystemPrompt } from '../src/services/chatbot/prompts.js'

const cases = {
  greeting: ['xin chào', 'shop ơi', 'có ai không', 'cho mình hỏi'],
  thanks: ['cảm ơn shop', 'ok', 'oke'],
  product_search: ['có esp32 không', 'arduino uno giá bao nhiêu', 'điện trở 220 ohm dùng làm gì', 'esp32 có giảm giá không', 'có loại nào dưới 100k không'],
  product_followup: ['còn hàng không'],
  order_inquiry: ['đơn hàng của tôi đâu'],
  shop_info: [
    'phí ship bao nhiêu', 'có giao tận nhà không', 'thanh toán bằng gì', 'bảo hành bao lâu', 'shop ở đâu',
    'số điện thoại shop', 'giờ mở cửa', 'cách đặt hàng', 'có khuyến mãi không', 'mã giảm giá',
    'mua nhiều có giảm giá không', 'hủy đơn thế nào', 'quên mật khẩu', 'có trả góp không',
  ],
  capabilities: ['bạn là ai', 'shop bán gì'],
  cheapest_product: ['sản phẩm rẻ nhất'],
  best_selling_products: ['bán chạy nhất là gì'],
}

for (const [intent, questions] of Object.entries(cases)) {
  test(`Nhận diện "${intent}"`, () => {
    for (const q of questions) assert.equal(detectIntent(q), intent, `"${q}"`)
  })
}

test('Prompt luôn có thông tin cửa hàng thật (phí ship, thanh toán, liên hệ)', () => {
  for (const intent of ['shop_info', 'general', 'product_search', 'order_inquiry']) {
    const prompt = buildSystemPrompt(intent, '', null)
    assert.match(prompt, /30\.000đ\/đơn, MIỄN PHÍ cho đơn từ 500\.000đ/)
    assert.match(prompt, /COD .*chuyển khoản.*MoMo/)
    assert.match(prompt, /hotline/)
  }
})

test('Hỏi tiếp về món vừa gợi ý (có lịch sử chat)', () => {
  const history = [{ role: 'assistant', text: 'Bạn xem thử Arduino Uno R3 (ARD-UNO-R3) nhé' }]
  for (const q of ['sản phẩm đó có gì', 'nó có gì', 'cái này giá bao nhiêu', 'thông số thế nào', 'sản phẩm này bảo hành bao lâu']) {
    assert.equal(detectIntent(q, history), 'product_followup', `"${q}"`)
  }
})

test('Không có AI: "bạn nghe tôi nói không" được đáp là bot vẫn đang nghe', async () => {
  const { replyOffTopic } = await import('../src/services/chatbot/replies.js')
  assert.match(replyOffTopic('bạn nghe tôi nói gì không'), /nghe đây|vẫn ở đây/)
})

test('"tư vấn sản phẩm đó" sau khi bot gợi ý món: hỏi tiếp món đó', () => {
  const history = [
    { role: 'user', text: 'sản phẩm nào bán chạy nhất ?' },
    { role: 'assistant', text: 'Món được săn nhiều nhất hiện nay là **Arduino Uno R3**.' },
  ]
  for (const q of ['tư vấn tôi sản phẩm đó đi', 'nói thêm về nó', 'sản phẩm đó đi', 'có nên mua cái này không']) {
    assert.equal(detectIntent(q, history), 'product_followup', q)
  }
  assert.equal(detectIntent('tư vấn cảm biến nhiệt độ', history), 'product_search')
})

test('Câu hỏi linh kiện không bị hiểu nhầm thành chuyện ăn uống ("liên quan tới" chứa "an toi")', async () => {
  const { replyOffTopic } = await import('../src/services/chatbot/replies.js')
  const reply = replyOffTopic('bạn có bán sản phẩm nào liên quan tới bộ phận máy tính không')
  assert.ok(!reply.includes('ăn uống'), reply)
})
