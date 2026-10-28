import SanPham from '../models/SanPham.js'
import { AppError } from '../utils/appError.js'
import { chatWithGroq } from '../utils/groqClient.js'

// ─── Cấu hình ────────────────────────────────────────────────────
const MAX_HISTORY_TURNS = 6        // Số lượt hội thoại giữ lại
const MAX_PRODUCTS_IN_PROMPT = 80  // Tối đa SP đưa vào prompt AI
const MAX_PRODUCTS_RETURNED = 4    // Tối đa SP hiển thị cho khách
const PRICE_TOLERANCE_RATIO = 0.25 // ±25% khi lọc giá chính xác
const PRICE_TOLERANCE_FIXED = 50000 // ±50,000đ cố định khi lọc giá

// ─── Trích xuất thông tin giá từ tiếng Việt ──────────────────────
function extractPriceInfo(text) {
  const t = text.toLowerCase().replace(/\./g, '').replace(/,/g, '')

  // Giá tối đa: "dưới 100k", "không quá 200000", "tối đa 150k"
  const maxMatch = t.match(/(?:dưới|duoi|tối đa|toi da|không quá|khong qua|max|<=?)\s*(\d+)\s*(k)?\b/)
  if (maxMatch) {
    const val = parseInt(maxMatch[1])
    return { type: 'max', value: maxMatch[2] ? val * 1000 : val >= 1000 ? val : val * 1000 }
  }

  // Khoảng giá: "từ 100k đến 300k", "100k-300k", "100000 đến 300000"
  const rangeMatch = t.match(/(?:từ|tu)?\s*(\d+)\s*(k)?\s*(?:đến|den|tới|toi|-)\s*(\d+)\s*(k)?\b/)
  if (rangeMatch) {
    let min = parseInt(rangeMatch[1])
    let max = parseInt(rangeMatch[3])
    if (rangeMatch[2]) min *= 1000
    else if (min < 1000) min *= 1000
    if (rangeMatch[4]) max *= 1000
    else if (max < 1000) max *= 1000
    return { type: 'range', min, max }
  }

  // Giá tối thiểu: "trên 100k", "từ 200k trở lên"
  const minMatch = t.match(/(?:trên|tren|hơn|hon|>=?)\s*(\d+)\s*(k)?\b/)
  if (minMatch) {
    const val = parseInt(minMatch[1])
    return { type: 'min', value: minMatch[2] ? val * 1000 : val >= 1000 ? val : val * 1000 }
  }

  // Giá chính xác: "100k", "200000đ", "150.000"
  const exactK = t.match(/(\d+)\s*k\b/)
  if (exactK) return { type: 'exact', value: parseInt(exactK[1]) * 1000 }

  const exactNum = t.match(/(\d{4,})\s*(?:đ|d|vnd)?/)
  if (exactNum) return { type: 'exact', value: parseInt(exactNum[1]) }

  return null
}

// ─── Xây dựng MongoDB filter từ thông tin giá ────────────────────
function buildPriceFilter(priceInfo) {
  if (!priceInfo) return null
  switch (priceInfo.type) {
    case 'max':   return { gia_ban: { $lte: priceInfo.value } }
    case 'min':   return { gia_ban: { $gte: priceInfo.value } }
    case 'range': return { gia_ban: { $gte: priceInfo.min, $lte: priceInfo.max } }
    case 'exact': {
      const tol = Math.max(priceInfo.value * PRICE_TOLERANCE_RATIO, PRICE_TOLERANCE_FIXED)
      return { gia_ban: { $gte: priceInfo.value - tol, $lte: priceInfo.value + tol } }
    }
    default: return null
  }
}

// ─── Phân loại intent của tin nhắn ───────────────────────────────
function detectIntent(message) {
  const m = message.toLowerCase()
  if (/(?:xin chào|hello|hi\b|chào|hey|alo|bắt đầu)/i.test(m)) return 'greeting'
  if (/(?:cảm ơn|cam on|thank|tạm biệt|bye|ok rồi|không cần)/i.test(m)) return 'thanks'
  if (/(?:đơn hàng|theo dõi|track|vận chuyển|giao hàng|ship|order|kiểm tra đơn)/i.test(m)) return 'order_inquiry'
  if (/(?:bảo hành|đổi trả|hoàn tiền|chính sách|quy định|điều khoản)/i.test(m)) return 'policy'
  if (/(?:cài đặt|hướng dẫn|sử dụng|kết nối|lỗi|fix|sửa|không hoạt động|code|lập trình)/i.test(m)) return 'technical'
  return 'product_search'
}

// ─── Trích xuất từ khóa tìm kiếm ─────────────────────────────────
function extractKeywords(message) {
  const stopWords = new Set([
    'tôi', 'toi', 'muốn', 'muon', 'mua', 'tìm', 'tim', 'có', 'co', 'không', 'khong',
    'giá', 'gia', 'cần', 'can', 'tư', 'tu', 'vấn', 'van', 'shop', 'ơi', 'oi',
    'bán', 'ban', 'cho', 'em', 'mình', 'minh', 'xem', 'bao', 'nhiêu', 'nào', 'nao',
    'loại', 'loai', 'tốt', 'tot', 'rẻ', 're', 'với', 'voi', 'là', 'la', 'và', 'va',
    'của', 'cua', 'từ', 'đến', 'den', 'hoặc', 'hoac', 'được', 'duoc', 'thì', 'thi',
    'hàng', 'hang', 'còn', 'con', 'kho', 'đang', 'dang', 'một', 'mot', 'cái', 'cai',
    'chiếc', 'bộ', 'bo', 'cục', 'cuc', 'hay', 'nên', 'nen', 'dùng', 'dung',
  ])
  return message
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stopWords.has(w))
}

// ─── Load sản phẩm thông minh theo context ───────────────────────
async function loadRelevantProducts(message, history = []) {
  const allText = [message, ...history.slice(-4).map((h) => h.text || '')].join(' ')
  const priceInfo = extractPriceInfo(allText)
  const keywords = extractKeywords(message)
  const priceFilter = buildPriceFilter(priceInfo)
  const baseFilter = { trang_thai: true, so_luong_ton: { $gt: 0 } }

  const selectFields = 'ten_san_pham ma_san_pham gia_ban gia_goc mo_ta danh_muc_id so_luong_ton hinh_anh'

  // 1. Thử MongoDB text search (dùng index text)
  if (keywords.length > 0) {
    try {
      const textResults = await SanPham.find({
        ...baseFilter,
        ...(priceFilter || {}),
        $text: { $search: keywords.join(' ') },
      })
        .populate('danh_muc_id', 'ten_danh_muc')
        .select(selectFields)
        .sort({ score: { $meta: 'textScore' } })
        .limit(MAX_PRODUCTS_IN_PROMPT)

      if (textResults.length >= 3) return { products: textResults, priceInfo }
    } catch (_) { /* text index có thể chưa được tạo */ }

    // 2. Regex fallback
    const patterns = keywords.slice(0, 5).map((w) => new RegExp(w, 'i'))
    const regexResults = await SanPham.find({
      ...baseFilter,
      ...(priceFilter || {}),
      $or: [
        { ten_san_pham: { $in: patterns } },
        { ma_san_pham: { $in: patterns } },
        { mo_ta: { $in: patterns } },
      ],
    })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select(selectFields)
      .limit(MAX_PRODUCTS_IN_PROMPT)

    if (regexResults.length >= 2) return { products: regexResults, priceInfo }
  }

  // 3. Load tất cả sản phẩm trong khoảng giá (nếu có) hoặc toàn bộ
  const fallbackProducts = await SanPham.find({
    ...baseFilter,
    ...(priceFilter || {}),
  })
    .populate('danh_muc_id', 'ten_danh_muc')
    .select(selectFields)
    .sort({ so_luong_ton: -1 })
    .limit(MAX_PRODUCTS_IN_PROMPT)

  return { products: fallbackProducts, priceInfo }
}

// ─── Format danh sách sản phẩm cho prompt ────────────────────────
function formatProductList(products) {
  if (!products.length) return '(Không có sản phẩm phù hợp trong kho)'
  return products
    .map((p) => {
      const discount =
        p.gia_goc && p.gia_goc > p.gia_ban
          ? ` [Giảm ${Math.round((1 - p.gia_ban / p.gia_goc) * 100)}%]`
          : ''
      const desc = p.mo_ta ? ` | ${p.mo_ta.slice(0, 60)}` : ''
      return `[${p.ma_san_pham}] ${p.ten_san_pham} | ${p.danh_muc_id?.ten_danh_muc || 'N/A'} | ${p.gia_ban.toLocaleString('vi-VN')}đ${discount} | Tồn: ${p.so_luong_ton}${desc}`
    })
    .join('\n')
}

// ─── Xây dựng system prompt theo intent ──────────────────────────
function buildSystemPrompt(intent, productList, priceInfo) {
  const storeInfo = `TECHPARTS - Cửa hàng linh kiện điện tử:
• Chuyên: Arduino, ESP8266/ESP32, Raspberry Pi, sensors, modules IoT, robotics
• Bảo hành: 3-6 tháng | Đổi trả: 7 ngày nếu lỗi nhà sản xuất
• Giao hàng toàn quốc | Hỗ trợ kỹ thuật cơ bản`

  const jsonFormat = `
QUY TẮC ĐỊNH DẠNG (BẮT BUỘC - chỉ JSON, không text thêm):
{
  "reply": "Câu trả lời tiếng Việt ngắn gọn. KHÔNG đề cập mã hoặc tên sản phẩm trong câu này.",
  "product_codes": ["MA_SP_1", "MA_SP_2"]
}
• product_codes: tối đa ${MAX_PRODUCTS_RETURNED} mã sản phẩm phù hợp nhất. Để [] nếu không cần.
• Chỉ gợi ý sản phẩm có tồn kho > 0.
• reply phải thân thiện, tiếng Việt, tối đa 3 câu.`

  // Intent: chào hỏi
  if (intent === 'greeting') {
    return `Bạn là trợ lý AI tư vấn của ${storeInfo}

Hãy chào hỏi thân thiện và hỏi khách đang cần tìm gì.
${jsonFormat}`
  }

  // Intent: cảm ơn / kết thúc
  if (intent === 'thanks') {
    return `Bạn là trợ lý AI tư vấn của ${storeInfo}

Hãy phản hồi lịch sự và mời khách quay lại nếu cần hỗ trợ thêm.
${jsonFormat}`
  }

  // Intent: hỏi đơn hàng
  if (intent === 'order_inquiry') {
    return `Bạn là trợ lý AI tư vấn của ${storeInfo}

Khách đang hỏi về đơn hàng. Hướng dẫn khách:
- Vào mục "Đơn hàng của tôi" trên website để kiểm tra trạng thái
- Liên hệ hỗ trợ qua email hoặc hotline cửa hàng nếu cần thêm trợ giúp
${jsonFormat}`
  }

  // Intent: hỏi chính sách
  if (intent === 'policy') {
    return `Bạn là trợ lý AI tư vấn của ${storeInfo}

Trả lời về chính sách của cửa hàng dựa trên thông tin sau:
- Bảo hành: 3-6 tháng tùy loại sản phẩm
- Đổi trả: 7 ngày kể từ ngày nhận hàng nếu lỗi do nhà sản xuất
- Giao hàng: toàn quốc, phí ship tùy khu vực
- Thanh toán: COD, chuyển khoản, MoMo
${jsonFormat}`
  }

  // Intent: hỗ trợ kỹ thuật
  if (intent === 'technical') {
    return `Bạn là trợ lý AI tư vấn kỹ thuật của ${storeInfo}

DANH SÁCH SẢN PHẨM CÓ THỂ LIÊN QUAN:
${productList}

Trả lời câu hỏi kỹ thuật về linh kiện điện tử và gợi ý sản phẩm phù hợp nếu có.
${jsonFormat}`
  }

  // Intent: tìm sản phẩm (mặc định)
  const priceContext = priceInfo
    ? `\nKhách tìm mức giá: ${
        priceInfo.type === 'max'
          ? `dưới ${priceInfo.value.toLocaleString('vi-VN')}đ`
          : priceInfo.type === 'min'
          ? `trên ${priceInfo.value.toLocaleString('vi-VN')}đ`
          : priceInfo.type === 'range'
          ? `từ ${priceInfo.min.toLocaleString('vi-VN')}đ đến ${priceInfo.max.toLocaleString('vi-VN')}đ`
          : `khoảng ${priceInfo.value.toLocaleString('vi-VN')}đ`
      }`
    : ''

  return `Bạn là trợ lý AI tư vấn sản phẩm của ${storeInfo}
${priceContext}

DANH SÁCH SẢN PHẨM PHÙ HỢP (chỉ gợi ý từ danh sách này):
${productList}

HƯỚNG DẪN TƯ VẤN:
• Hỏi chung: gợi ý 2-4 sản phẩm nổi bật phù hợp nhất
• Yêu cầu cụ thể: chọn đúng sản phẩm phù hợp nhất
• Không có hàng phù hợp: thông báo lịch sự, hỏi thêm yêu cầu
• KHÔNG đề cập mã sản phẩm hoặc tên sản phẩm cụ thể trong "reply"
${jsonFormat}`
}

// ─── Parse JSON an toàn, hỗ trợ markdown code block ─────────────
function safeParseJSON(raw) {
  if (!raw) return null
  let text = raw.trim()

  // Loại bỏ markdown code block
  const mdMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (mdMatch) text = mdMatch[1].trim()

  // Tìm JSON object đầu tiên trong text
  const objMatch = text.match(/\{[\s\S]*\}/)
  if (objMatch) text = objMatch[0]

  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

// ─── Lọc sản phẩm theo priceInfo ─────────────────────────────────
function filterByPrice(products, priceInfo) {
  if (!priceInfo || !products.length) return products
  return products.filter((p) => {
    switch (priceInfo.type) {
      case 'max':   return p.gia_ban <= priceInfo.value
      case 'min':   return p.gia_ban >= priceInfo.value
      case 'range': return p.gia_ban >= priceInfo.min && p.gia_ban <= priceInfo.max
      case 'exact': {
        const tol = Math.max(priceInfo.value * PRICE_TOLERANCE_RATIO, PRICE_TOLERANCE_FIXED)
        return Math.abs(p.gia_ban - priceInfo.value) <= tol
      }
      default: return true
    }
  })
}

// ─── Hàm chat chính ──────────────────────────────────────────────
export async function chat({ message, history = [] }) {
  if (!message?.trim()) throw new AppError('Thiếu nội dung tin nhắn', 400)
  if (!process.env.GROQ_API_KEY) {
    console.error('GROQ_API_KEY is not set!')
    throw new AppError('API key chưa được cấu hình', 500)
  }

  const intent = detectIntent(message)

  // Greeting/thanks: phản hồi nhanh không cần query DB
  if (intent === 'greeting') {
    return {
      reply:
        'Xin chào! Tôi là trợ lý AI của TechParts 🤖 Bạn đang cần tìm linh kiện gì? Tôi có thể giúp bạn tìm Arduino, ESP32, sensors, modules và nhiều linh kiện khác!',
      products: [],
    }
  }
  if (intent === 'thanks') {
    return {
      reply: 'Cảm ơn bạn đã ghé TechParts! 😊 Nếu cần tư vấn thêm, tôi luôn sẵn sàng hỗ trợ nhé!',
      products: [],
    }
  }

  // Load sản phẩm thông minh
  const { products: relevantProducts, priceInfo } = await loadRelevantProducts(message, history)
  const productList = formatProductList(relevantProducts)
  const systemPrompt = buildSystemPrompt(intent, productList, priceInfo)

  // Xây dựng messages với history giới hạn
  const messages = [{ role: 'system', content: systemPrompt }]
  const recentHistory = history.slice(-MAX_HISTORY_TURNS)
  for (const turn of recentHistory) {
    if (turn.role && turn.text) {
      messages.push({
        role: turn.role === 'user' ? 'user' : 'assistant',
        content: turn.text,
      })
    }
  }
  messages.push({ role: 'user', content: message })

  // Gọi Groq AI
  let rawContent = null
  try {
    rawContent = await chatWithGroq({
      messages,
      temperature: 0.5,
      max_tokens: 800,
      json: true,
    })
  } catch (err) {
    console.warn('Groq AI error, falling back to local search:', err.message)
    return await searchProductsFallback(message, priceInfo)
  }

  // Parse JSON response
  const parsed = safeParseJSON(rawContent)
  if (!parsed) {
    return {
      reply:
        typeof rawContent === 'string' && rawContent.length < 500
          ? rawContent
          : 'Xin lỗi, tôi không thể trả lời lúc này. Bạn thử hỏi lại nhé!',
      products: [],
    }
  }

  let reply = parsed.reply || 'Xin lỗi, tôi không thể trả lời lúc này.'
  let products = []

  // Lấy sản phẩm theo mã AI gợi ý
  if (Array.isArray(parsed.product_codes) && parsed.product_codes.length > 0) {
    const codes = parsed.product_codes.slice(0, MAX_PRODUCTS_RETURNED)
    const matched = await SanPham.find({
      ma_san_pham: { $in: codes },
      trang_thai: true,
      so_luong_ton: { $gt: 0 },
    })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select('_id ten_san_pham ma_san_pham gia_ban gia_goc hinh_anh so_luong_ton danh_muc_id')

    // Giữ thứ tự theo AI gợi ý
    products = codes.map((code) => matched.find((p) => p.ma_san_pham === code)).filter(Boolean)

    // Lọc chặt theo giá nếu khách yêu cầu giá cụ thể
    if (priceInfo) {
      const filtered = filterByPrice(products, priceInfo)
      if (filtered.length === 0 && priceInfo.type === 'exact') {
        reply = `Xin lỗi, TechParts hiện chưa có sản phẩm nào sát mức giá ${priceInfo.value.toLocaleString('vi-VN')}đ. Bạn có thể điều chỉnh ngân sách hoặc mô tả cụ thể hơn về linh kiện cần tìm nhé!`
        products = []
      } else if (filtered.length > 0) {
        products = filtered
      }
    }
  }

  return { reply, products }
}

// ─── Fallback khi Groq API lỗi ───────────────────────────────────
async function searchProductsFallback(message, priceInfo = null) {
  if (!priceInfo) priceInfo = extractPriceInfo(message)
  const keywords = extractKeywords(message)
  const priceFilter = buildPriceFilter(priceInfo)
  const baseFilter = { trang_thai: true, so_luong_ton: { $gt: 0 } }
  const selectFields =
    '_id ten_san_pham ma_san_pham gia_ban gia_goc hinh_anh so_luong_ton danh_muc_id'

  let matched = []

  // 1. Text search
  if (keywords.length > 0) {
    try {
      matched = await SanPham.find({
        ...baseFilter,
        ...(priceFilter || {}),
        $text: { $search: keywords.join(' ') },
      })
        .populate('danh_muc_id', 'ten_danh_muc')
        .select(selectFields)
        .sort({ score: { $meta: 'textScore' } })
        .limit(8)
    } catch (_) {}
  }

  // 2. Regex fallback
  if (matched.length === 0 && keywords.length > 0) {
    const patterns = keywords.slice(0, 4).map((w) => new RegExp(w, 'i'))
    matched = await SanPham.find({
      ...baseFilter,
      ...(priceFilter || {}),
      $or: [
        { ten_san_pham: { $in: patterns } },
        { ma_san_pham: { $in: patterns } },
        { mo_ta: { $in: patterns } },
      ],
    })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select(selectFields)
      .limit(8)
  }

  // 3. Sản phẩm mới nhất trong khoảng giá
  if (matched.length === 0) {
    matched = await SanPham.find({ ...baseFilter, ...(priceFilter || {}) })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select(selectFields)
      .sort({ createdAt: -1 })
      .limit(MAX_PRODUCTS_RETURNED)
  }

  // Sắp xếp gần target nhất nếu giá chính xác
  if (priceInfo?.type === 'exact' && matched.length > 0) {
    matched.sort((a, b) => Math.abs(a.gia_ban - priceInfo.value) - Math.abs(b.gia_ban - priceInfo.value))
  }

  const reply =
    matched.length > 0
      ? 'Tôi tìm được một số sản phẩm có thể phù hợp tại TechParts:'
      : 'Xin lỗi, TechParts hiện chưa có sản phẩm phù hợp. Bạn thử mô tả cụ thể hơn về linh kiện cần tìm nhé!'

  return { reply, products: matched.slice(0, MAX_PRODUCTS_RETURNED) }
}
