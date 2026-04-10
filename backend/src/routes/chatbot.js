import express from 'express'
import SanPham from '../models/SanPham.js'

const router = express.Router()

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

// POST /api/chatbot
router.post('/', async (req, res) => {
  try {
    const { message, history = [] } = req.body
    if (!message) return res.status(400).json({ message: 'Thiếu nội dung tin nhắn' })

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      console.error('GROQ_API_KEY is not set!')
      return res.status(500).json({ message: 'API key chưa được cấu hình' })
    }

    // Lấy danh sách sản phẩm đang hoạt động từ DB
    const allProducts = await SanPham.find({ trang_thai: true })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select('ten_san_pham ma_san_pham gia_ban gia_goc mo_ta danh_muc_id so_luong_ton hinh_anh')
      .limit(100)

    const productList = allProducts
      .map(
        (p) =>
          `[${p.ma_san_pham}] ${p.ten_san_pham} | Danh mục: ${p.danh_muc_id?.ten_danh_muc || 'N/A'} | Giá: ${p.gia_ban.toLocaleString('vi-VN')}đ | Tồn: ${p.so_luong_ton}${p.mo_ta ? ` | Mô tả: ${p.mo_ta.slice(0, 80)}` : ''}`
      )
      .join('\n')

    const systemPrompt = `Bạn là trợ lý AI tư vấn sản phẩm của cửa hàng linh kiện điện tử TechParts.

DANH SÁCH SẢN PHẨM (chỉ gợi ý từ danh sách này, chỉ sản phẩm còn tồn kho > 0):
${productList}

QUY TẮC QUAN TRỌNG - BẮT BUỘC:
Luôn luôn trả lời theo đúng định dạng JSON sau, không thêm bất kỳ text nào ngoài JSON:
{
  "reply": "Nội dung trả lời bằng tiếng Việt, thân thiện, ngắn gọn. KHÔNG liệt kê sản phẩm trong reply vì đã có product_codes.",
  "product_codes": ["MA_SP_1", "MA_SP_2"]
}

- "reply": câu trả lời ngắn gọn, thân thiện (không cần liệt kê tên/giá sản phẩm vì UI sẽ hiển thị)
- "product_codes": mảng mã sản phẩm (ma_san_pham) phù hợp nhất, tối đa 4 sản phẩm. Để [] nếu không có sản phẩm liên quan.
- Chỉ gợi ý sản phẩm có tồn kho > 0
- Nếu không rõ nhu cầu, hỏi thêm và để product_codes: []`

    const messages = [{ role: 'system', content: systemPrompt }]

    for (const turn of history) {
      if (turn.role && turn.text) {
        messages.push({
          role: turn.role === 'user' ? 'user' : 'assistant',
          content: turn.text,
        })
      }
    }

    messages.push({ role: 'user', content: message })

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.6,
        max_tokens: 1024,
        response_format: { type: 'json_object' },
      }),
    })

    if (!response.ok) {
      const errData = await response.json()
      console.error('Groq API error:', JSON.stringify(errData, null, 2))
      const detail = errData?.error?.message || 'Lỗi kết nối Groq API'
      return res.status(500).json({ message: detail })
    }

    const data = await response.json()
    const rawContent = data.choices?.[0]?.message?.content || '{}'

    let reply = 'Xin lỗi, tôi không thể trả lời lúc này.'
    let products = []

    try {
      const parsed = JSON.parse(rawContent)
      reply = parsed.reply || reply

      if (Array.isArray(parsed.product_codes) && parsed.product_codes.length > 0) {
        const codes = parsed.product_codes.slice(0, 4)
        const matched = await SanPham.find({ ma_san_pham: { $in: codes }, trang_thai: true })
          .populate('danh_muc_id', 'ten_danh_muc')
          .select('_id ten_san_pham ma_san_pham gia_ban gia_goc hinh_anh so_luong_ton danh_muc_id')

        // Giữ thứ tự theo product_codes
        products = codes
          .map((code) => matched.find((p) => p.ma_san_pham === code))
          .filter(Boolean)
      }
    } catch (e) {
      console.error('JSON parse error:', e)
      reply = rawContent
    }

    res.json({ reply, products })
  } catch (err) {
    console.error('Chatbot error:', err)
    res.status(500).json({ message: err.message })
  }
})

export default router
