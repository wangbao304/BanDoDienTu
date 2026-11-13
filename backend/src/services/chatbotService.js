import SanPham from '../models/SanPham.js'
import { getSanPhamBanChay } from './thongKeService.js'
import { AppError } from '../utils/appError.js'
import { chatWithGroq } from '../utils/groqClient.js'

// ─── Cấu hình ────────────────────────────────────────────────────
const MAX_HISTORY_TURNS = 6        // Số lượt hội thoại giữ lại
const MAX_PRODUCTS_IN_PROMPT = 80  // Tối đa SP đưa vào prompt AI
const MAX_PRODUCTS_RETURNED = 4    // Tối đa SP hiển thị cho khách
const PRICE_TOLERANCE_RATIO = 0.25 // ±25% khi lọc giá chính xác
const PRICE_TOLERANCE_FIXED = 50000 // ±50,000đ cố định khi lọc giá

// Chọn ngẫu nhiên 1 câu trong danh sách để câu trả lời cứng không bị lặp
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

function normalizeText(text = '') {
  return text
    .toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}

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
  // (?<![\p{L}\d]) để không bắt nhầm số nằm trong tên linh kiện như "esp32-cam"
  const rangeMatch = t.match(/(?:từ|tu)?\s*(?<![\p{L}\d])(\d+)\s*(k)?\s*(?:đến|den|tới|toi|-)\s*(\d+)\s*(k)?\b/u)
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
  // Số phải đứng riêng, không dính chữ cái phía trước (tránh ESP8266, MPU6050, 18650...)
  const exactK = t.match(/(?<![\p{L}\d])(\d+)\s*k\b/u)
  if (exactK) return { type: 'exact', value: parseInt(exactK[1]) * 1000 }

  const exactNum = t.match(/(?<![\p{L}\d])(\d{4,})\s*(?:đ|d|vnd)?/u)
  if (exactNum) return { type: 'exact', value: parseInt(exactNum[1]) }

  return null
}

// ─── Xây dựng MongoDB filter từ thông tin giá ────────────────────
function buildPriceFilter(priceInfo) {
  if (!priceInfo) return null
  switch (priceInfo.type) {
    case 'max': return { gia_ban: { $lte: priceInfo.value } }
    case 'min': return { gia_ban: { $gte: priceInfo.value } }
    case 'range': return { gia_ban: { $gte: priceInfo.min, $lte: priceInfo.max } }
    case 'exact': {
      const tol = Math.max(priceInfo.value * PRICE_TOLERANCE_RATIO, PRICE_TOLERANCE_FIXED)
      return { gia_ban: { $gte: priceInfo.value - tol, $lte: priceInfo.value + tol } }
    }
    default: return null
  }
}

// ─── Phân loại intent của tin nhắn ───────────────────────────────
function detectIntent(message, history = []) {
  const m = normalizeText(message)
  const recentContext = normalizeText(history.slice(-4).map((turn) => turn.text || '').join(' '))
  const isPriceFollowUp = /(?:con|the|vay|neu vay|loai nao|cai nao)/.test(m)
    && /(?:gia|san pham|linh kien|cao nhat|dat nhat|thap nhat|re nhat)/.test(recentContext)
  if (isPriceFollowUp && /(?:thap nhat|re nhat|re hon|gia thap)/.test(m)) return 'cheapest_product'
  if (isPriceFollowUp && /(?:cao nhat|dat nhat|dat hon|gia cao)/.test(m)) return 'most_expensive_product'
  if (/(?:^|\b)(?:xin chao|hello|hi|chao|hey|alo|bat dau)(?:\b|$)/.test(m)) return 'greeting'
  if (/(?:cam on|thank|tam biet|bye|ok roi|khong can)/.test(m)) return 'thanks'

  // Hỏi bot là ai / làm được gì / shop bán gì → trả lời ngay, không cần gọi AI
  const asksWhoOrWhat = /\b(?:ban|shop|em)\s+(?:la\s+(?:ai|gi)|ten\s+gi)\b/.test(m)
    || /\b(?:shop|cua hang)\s+ban\s+gi\b/.test(m)
  const asksHelp = m.length <= 40
    && /(?:giup|ho tro|lam duoc|lam gi|biet gi|tu van)/.test(m)
    && /\bgi\b/.test(m)
    && !/(?:linh kien|arduino|esp|sensor|cam bien|module|mach|san pham|gia|mua|don hang)/.test(m)
  if (asksWhoOrWhat || asksHelp) return 'capabilities'

  // Khách hỏi lại độ chính xác của số liệu bot vừa đưa → trả lời thật thà, không cần AI
  if (/(?:chinh xac|dung khong|that khong|co chac|chac khong|tin duoc|so lieu|co dung)/.test(m)
    && !/(?:mua|tim|esp|arduino|sensor|cam bien|module|mach|gia bao nhieu)/.test(m)) return 'data_accuracy'

  if (/(?:don hang|theo doi|track|van chuyen|giao hang|ship|order|kiem tra don)/.test(m)) return 'order_inquiry'
  if (/(?:bao hanh|doi tra|hoan tien|chinh sach|quy dinh|dieu khoan|thanh toan)/.test(m)) return 'policy'
  if (/(?:ban chay|ban nhieu|mua nhieu|tieu thu nhieu|doanh so cao)/.test(m)) return 'best_selling_products'
  if (/(?:cao nhat|dat nhat|thap nhat|re nhat)/.test(m)
    && /(?:gia|san pham|linh kien|cai nao|loai nao)/.test(m)) {
    return /(?:thap nhat|re nhat)/.test(m) ? 'cheapest_product' : 'most_expensive_product'
  }
  // \b để "relay" không bị hiểu là "re" (rẻ), "dat hang" không bị hiểu là "đắt"
  if (/\b(?:gia cao|gia thap|dat(?!\s+hang)|re)\b/.test(m)
    && /\b(?:gia|san pham|linh kien|cai nao|loai nao)\b/.test(m)) {
    return /\b(?:gia thap|re)\b/.test(m) ? 'low_priced_products' : 'high_priced_products'
  }
  if (/(?:duoi|toi da|khong qua|tren|hon|tu|tam|khoang)\s*\d+\s*k?\b/.test(m)) return 'product_search'
  if (/(?:cai dat|huong dan|su dung|ket noi|loi|fix|sua|khong hoat dong|code|lap trinh)/.test(m)
    && /(?:arduino|esp32|esp8266|raspberry|sensor|cam bien|module|mach|linh kien|dien tu)/.test(m)) return 'technical'
  if (/(?:dat hang|mua|tim|san pham|linh kien|arduino|esp32|esp8266|raspberry|sensor|cam bien|module|mach)/.test(m)) return 'product_search'
  return 'general'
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
    'sản', 'san', 'phẩm', 'pham', 'dưới', 'duoi', 'trên', 'tren', 'tối', 'toi', 'đa', 'da', 'quá', 'qua', 'gi',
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
  const searchTerms = keywords.filter((word) => !/^\d+k?$/i.test(word) && !['k', 'vnd'].includes(word))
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

      if (textResults.length > 0) return { products: textResults.slice(0, 12), priceInfo }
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

    if (regexResults.length > 0) return { products: regexResults.slice(0, 12), priceInfo }
  }

  // Nếu khách chỉ nêu ngân sách, lấy một nhóm nhỏ đúng khoảng giá.
  if (priceInfo && searchTerms.length === 0) {
    const priceResults = await SanPham.find({ ...baseFilter, ...(priceFilter || {}) })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select(selectFields)
      .sort({ gia_ban: priceInfo.type === 'max' ? -1 : 1 })
      .limit(12)
    return { products: priceResults, priceInfo }
  }

  // Truy vấn quá chung/không khớp thì không đưa toàn bộ kho vào prompt.
  return { products: [], priceInfo }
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

  // Phong cách giao tiếp + định dạng JSON: dùng chung cho mọi nhánh
  const jsonFormat = `
PHONG CÁCH GIAO TIẾP:
• Xưng "mình", gọi khách là "bạn". Nói như nhân viên cửa hàng linh kiện thân thiện, tự nhiên, không như máy.
• Trả lời đúng trọng tâm câu vừa hỏi, ngắn gọn. Không tự giới thiệu lại, không lặp câu mở đầu của các lượt trước.
• Không nói "Tôi là trợ lý AI" trừ khi khách hỏi. Dùng emoji tối đa 1 cái, hoặc không dùng.
• Câu xã giao nhỏ (nghe không, còn đó không, bạn làm được gì): đáp ngắn, tự nhiên rồi hỏi nhẹ khách cần gì.

QUY TẮC ĐỊNH DẠNG (BẮT BUỘC - chỉ trả về JSON, không thêm chữ nào khác):
{
  "reply": "Câu trả lời tiếng Việt tự nhiên",
  "product_codes": ["MA_SP_1"]
}
• product_codes: chỉ dùng mã có trong danh sách được cung cấp. Để [] nếu không cần hiển thị sản phẩm.
• Chỉ gợi ý sản phẩm có tồn kho > 0.
• Tối đa ${MAX_PRODUCTS_RETURNED} mã, nhưng nên chọn ít hơn nếu khách hỏi cụ thể.`

  // Intent: chào hỏi
  if (intent === 'greeting') {
    return `Bạn là nhân viên tư vấn của ${storeInfo}

Chào khách thân thiện và hỏi khách cần tìm gì.
${jsonFormat}`
  }

  // Intent: cảm ơn / kết thúc
  if (intent === 'thanks') {
    return `Bạn là nhân viên tư vấn của ${storeInfo}

Đáp lại ngắn gọn, thân thiện và mời khách hỏi thêm nếu cần.
${jsonFormat}`
  }

  // Intent: hỏi đơn hàng
  if (intent === 'order_inquiry') {
    return `Bạn là nhân viên tư vấn của ${storeInfo}

Khách đang hỏi về đơn hàng. Hướng dẫn khách:
- Vào mục "Đơn hàng của tôi" trên website để kiểm tra trạng thái
- Liên hệ hỗ trợ qua email hoặc hotline cửa hàng nếu cần thêm trợ giúp
${jsonFormat}`
  }

  // Intent: hỏi chính sách
  if (intent === 'policy') {
    return `Bạn là nhân viên tư vấn của ${storeInfo}

Trả lời về chính sách của cửa hàng dựa trên thông tin sau:
- Bảo hành: 3-6 tháng tùy loại sản phẩm
- Đổi trả: 7 ngày kể từ ngày nhận hàng nếu lỗi do nhà sản xuất
- Giao hàng: toàn quốc, phí ship tùy khu vực
- Thanh toán: COD, chuyển khoản, MoMo
${jsonFormat}`
  }

  // Intent: hỗ trợ kỹ thuật
  if (intent === 'technical') {
    return `Bạn là nhân viên tư vấn kỹ thuật của ${storeInfo}

DANH SÁCH SẢN PHẨM CÓ THỂ LIÊN QUAN:
${productList}

Trả lời câu hỏi kỹ thuật về linh kiện điện tử, gợi ý sản phẩm phù hợp nếu có trong danh sách.
${jsonFormat}`
  }

  // Intent: câu hỏi chung / xã giao
  if (intent === 'general') {
    return `Bạn là nhân viên chăm sóc khách hàng của ${storeInfo}.
• Khách hỏi bạn là ai hoặc giúp được gì: trả lời ngắn, tự nhiên rằng bạn hỗ trợ tìm và chọn linh kiện, xem giá, và giải đáp về đơn hàng, bảo hành, đổi trả, giao hàng. Rồi hỏi khách đang làm dự án gì.
• Khách hỏi lại số liệu, giá hay thông tin bạn vừa đưa có chính xác không: nói thật là giá và tồn kho lấy từ hệ thống cửa hàng nhưng có thể thay đổi, nên mở trang sản phẩm xem lại trước khi đặt; thông số kỹ thuật nên đối chiếu thêm ở mô tả hoặc datasheet. Không khẳng định tuyệt đối là đúng 100%.
• Khách hỏi tiếp về câu trả lời trước nhưng bạn không đủ thông tin để trả lời: nói thẳng là chưa chắc, rồi hỏi khách muốn hỏi sản phẩm nào.
• Chuyện xã giao nhỏ: đáp tự nhiên, ngắn, rồi hỏi khách cần gì.
• Câu hỏi về cửa hàng, đơn hàng, thanh toán, giao nhận, bảo hành, đổi trả, linh kiện: trả lời dựa trên thông tin cửa hàng ở trên. Nếu không có thông tin thì nói thẳng là mình chưa có, tuyệt đối không tự đoán.
• Câu hoàn toàn ngoài lề (thời tiết, bài tập, chính trị...): từ chối nhẹ nhàng trong 1 câu rồi hướng lại việc của cửa hàng.
• product_codes luôn là [].
${jsonFormat}`
  }

  // Intent: tìm sản phẩm (mặc định)
  const priceContext = priceInfo
    ? `\nKhách tìm mức giá: ${priceInfo.type === 'max'
      ? `dưới ${priceInfo.value.toLocaleString('vi-VN')}đ`
      : priceInfo.type === 'min'
        ? `trên ${priceInfo.value.toLocaleString('vi-VN')}đ`
        : priceInfo.type === 'range'
          ? `từ ${priceInfo.min.toLocaleString('vi-VN')}đ đến ${priceInfo.max.toLocaleString('vi-VN')}đ`
          : `khoảng ${priceInfo.value.toLocaleString('vi-VN')}đ`
    }`
    : ''

  return `Bạn là nhân viên tư vấn của ${storeInfo}
${priceContext}

DANH SÁCH SẢN PHẨM PHÙ HỢP (chỉ được nói về sản phẩm trong danh sách này):
${productList}

CÁCH TRẢ LỜI:
• Trả lời đúng điều khách vừa hỏi, như nhân viên bán hàng thật. Không dùng mẫu câu giống nhau giữa các lượt.
• Khách hỏi một món cụ thể: nói thẳng có hay không, nêu tên và giá món phù hợp nhất, chọn 1-2 mã.
• Khách hỏi chung hoặc cần so sánh: nêu 2-3 lựa chọn kèm lý do ngắn, chọn 2-3 mã.
• Khách nói quá chung, chưa rõ nhu cầu: hỏi lại 1 câu về mục đích hoặc ngân sách, product_codes là [].
• Không có hàng phù hợp: nói thẳng, gợi ý lựa chọn gần nhất nếu có trong danh sách, hoặc hỏi thêm, product_codes là [].
• Được nhắc tên và giá sản phẩm trong "reply", nhưng phải lấy đúng từ danh sách, tuyệt đối không bịa tên, giá hay thông số.
• Độ dài 1-4 câu tùy nội dung.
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
      case 'max': return p.gia_ban <= priceInfo.value
      case 'min': return p.gia_ban >= priceInfo.value
      case 'range': return p.gia_ban >= priceInfo.min && p.gia_ban <= priceInfo.max
      case 'exact': {
        const tol = Math.max(priceInfo.value * PRICE_TOLERANCE_RATIO, PRICE_TOLERANCE_FIXED)
        return Math.abs(p.gia_ban - priceInfo.value) <= tol
      }
      default: return true
    }
  })
}

// ─── Trả lời khi không dùng được AI (thiếu key hoặc Groq lỗi) ────
async function replyWithoutAI(intent, message, priceInfo) {
  if (intent === 'product_search' || intent === 'technical') {
    return searchProductsFallback(message, priceInfo)
  }
  return {
    reply: pick([
      'Mình chưa trả lời được câu này, bạn nói rõ hơn giúp mình nhé. Mình hỗ trợ về linh kiện, đơn hàng và chính sách của TechParts.',
      'Hơi khó hiểu một chút, bạn hỏi lại cụ thể hơn được không? Ví dụ bạn cần tìm linh kiện gì hay cần hỏi về đơn hàng.',
    ]),
    products: [],
  }
}

// ─── Hàm chat chính ──────────────────────────────────────────────
export async function chat({ message, history = [] }) {
  if (!message?.trim()) throw new AppError('Thiếu nội dung tin nhắn', 400)

  const intent = detectIntent(message, history)

  // Các intent trả lời nhanh: không cần query DB, không cần gọi AI
  if (intent === 'greeting') {
    return {
      reply: pick([
        'Chào bạn! Bạn đang tìm linh kiện gì để mình xem giúp nhé?',
        'Hi bạn, TechParts nghe đây. Bạn cần mua gì hay cần hỏi gì không?',
        'Chào bạn nha, hôm nay bạn định làm dự án gì vậy?',
      ]),
      products: [],
    }
  }
  if (intent === 'thanks') {
    return {
      reply: pick([
        'Không có gì đâu bạn, cần gì cứ nhắn mình nhé!',
        'Cảm ơn bạn đã ghé TechParts, có gì thắc mắc cứ hỏi tiếp nha.',
        'Ok bạn, khi nào cần thêm linh kiện cứ nhắn mình.',
      ]),
      products: [],
    }
  }
  if (intent === 'capabilities') {
    return {
      reply: pick([
        'Mình giúp bạn chọn linh kiện cho dự án như Arduino, ESP32, cảm biến, module, xem giá và còn hàng hay không, ngoài ra giải đáp về đơn hàng, bảo hành, đổi trả. Bạn đang định làm gì để mình tư vấn nhé?',
        'Bạn cần tìm linh kiện, hỏi giá, so sánh mấy loại board hay hỏi về đơn hàng, bảo hành đều được hết. Bạn đang làm dự án gì vậy?',
        'Mình hỗ trợ tìm và chọn linh kiện điện tử, báo giá, kiểm tra còn hàng, và các thắc mắc về giao hàng, thanh toán, bảo hành. Bạn cứ kể nhu cầu, mình tư vấn cho.',
      ]),
      products: [],
    }
  }

  if (intent === 'data_accuracy') {
    return {
      reply: pick([
        'Giá và số lượng tồn mình lấy trực tiếp từ kho của TechParts ngay lúc bạn hỏi nên khá sát thực tế. Muốn chắc chắn trước khi đặt, bạn bấm "Xem" để mở trang sản phẩm xem giá và tồn kho mới nhất nhé. Còn thông số kỹ thuật thì bạn nên đối chiếu thêm trên trang sản phẩm hoặc datasheet.',
        'Giá, khuyến mãi và số lượng còn hàng mình lấy thẳng từ hệ thống của cửa hàng. Nhưng giá có thể thay đổi, nên trước khi đặt bạn mở trang sản phẩm xem lại cho chắc nhé. Thông số kỹ thuật bạn cũng nên kiểm tra thêm ở mô tả sản phẩm hoặc datasheet.',
      ]),
      products: [],
    }
  }

  if (['cheapest_product', 'most_expensive_product', 'low_priced_products', 'high_priced_products'].includes(intent)) {
    const isLow = intent === 'cheapest_product' || intent === 'low_priced_products'
    const limit = intent === 'cheapest_product' || intent === 'most_expensive_product' ? 1 : 3
    const query = SanPham.find({ trang_thai: true, so_luong_ton: { $gt: 0 } })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select('_id ten_san_pham ma_san_pham gia_ban gia_goc hinh_anh so_luong_ton danh_muc_id')
      .sort({ gia_ban: isLow ? 1 : -1 })
      .limit(limit)
    const products = await query
    return products.length
      ? { reply: intent === 'cheapest_product' ? 'Sản phẩm có giá thấp nhất hiện còn hàng là:' : intent === 'most_expensive_product' ? 'Sản phẩm có giá cao nhất hiện còn hàng là:' : isLow ? 'Một số sản phẩm có giá thấp hiện còn hàng:' : 'Một số sản phẩm có giá cao hiện còn hàng:', products }
      : { reply: 'Hiện cửa hàng chưa có sản phẩm còn hàng để so sánh giá.', products: [] }
  }

  if (intent === 'best_selling_products') {
    const requestedCount = Number(normalizeText(message).match(/(?:top|hang|so)?\s*(\d+)\s*(?:san pham|mat hang)?/)?.[1])
    const limit = requestedCount ? Math.min(requestedCount, 5) : /(?:nhat|nhieu nhat)/.test(normalizeText(message)) ? 1 : MAX_PRODUCTS_RETURNED
    const ranking = await getSanPhamBanChay(limit)
    if (!ranking.length) {
      return { reply: 'Hiện chưa có dữ liệu đơn hàng để xác định sản phẩm bán chạy.', products: [] }
    }

    const rankedProducts = await SanPham.find({
      _id: { $in: ranking.map((item) => item._id) },
      trang_thai: true,
    })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select('_id ten_san_pham ma_san_pham gia_ban gia_goc hinh_anh so_luong_ton danh_muc_id')
    const products = ranking
      .map((item) => {
        const product = rankedProducts.find((candidate) => candidate._id.toString() === item._id.toString())
        return product ? { ...product.toObject(), da_ban: item.da_ban } : null
      })
      .filter(Boolean)
    if (!products.length) return { reply: 'Chưa tìm thấy sản phẩm đang kinh doanh trong dữ liệu bán hàng.', products: [] }

    const reply = products.length === 1
      ? `Sản phẩm bán chạy nhất hiện nay là **${products[0].ten_san_pham}**, đã bán ${products[0].da_ban} sản phẩm.`
      : `Đây là ${products.length} sản phẩm bán chạy nhất theo số lượng trong đơn hàng:`
    return { reply, products }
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

  // Thiếu API key: vẫn trả lời được bằng tìm kiếm cục bộ thay vì báo lỗi 500
  if (!process.env.GROQ_API_KEY) {
    console.error('GROQ_API_KEY is not set!')
    return replyWithoutAI(intent, message, priceInfo)
  }

  // Gọi Groq AI
  let rawContent = null
  try {
    rawContent = await chatWithGroq({
      messages,
      temperature: 0.7,
      max_tokens: 800,
      json: true,
    })
  } catch (err) {
    console.warn('Groq AI error, falling back to local search:', err.message)
    return replyWithoutAI(intent, message, priceInfo)
  }

  // Parse JSON response
  const parsed = safeParseJSON(rawContent)
  if (!parsed) {
    return {
      reply:
        typeof rawContent === 'string' && rawContent.length < 500
          ? rawContent
          : 'Mình chưa trả lời được lúc này, bạn thử hỏi lại nhé!',
      products: [],
    }
  }

  let reply = parsed.reply || 'Mình chưa trả lời được lúc này, bạn thử hỏi lại nhé!'
  let products = []

  // Lấy sản phẩm theo mã AI gợi ý
  if ((intent === 'product_search' || intent === 'technical') && Array.isArray(parsed.product_codes) && parsed.product_codes.length > 0) {
    const allowedCodes = new Set(relevantProducts.map((product) => product.ma_san_pham))
    const codes = parsed.product_codes.filter((code) => allowedCodes.has(code)).slice(0, MAX_PRODUCTS_RETURNED)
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
        reply = `Mình chưa có sản phẩm nào sát mức giá ${priceInfo.value.toLocaleString('vi-VN')}đ. Bạn thử điều chỉnh ngân sách hoặc nói rõ hơn về linh kiện cần tìm nhé!`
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
    } catch (_) { }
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

  // Chỉ dùng ngân sách để tìm hàng khi khách không nêu tên/category cụ thể.
  const hasSearchTerms = keywords.some((word) => !/^\d+k?$/i.test(word) && !['k', 'vnd'].includes(word))
  if (matched.length === 0 && priceInfo && !hasSearchTerms) {
    matched = await SanPham.find({ ...baseFilter, ...(priceFilter || {}) })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select(selectFields)
      .sort({ gia_ban: priceInfo.type === 'max' ? -1 : 1 })
      .limit(MAX_PRODUCTS_RETURNED)
  }

  // Sắp xếp gần target nhất nếu giá chính xác
  if (priceInfo?.type === 'exact' && matched.length > 0) {
    matched.sort((a, b) => Math.abs(a.gia_ban - priceInfo.value) - Math.abs(b.gia_ban - priceInfo.value))
  }

  const reply =
    matched.length > 0
      ? pick([
        'Mình tìm được vài sản phẩm có thể hợp với bạn đây:',
        'Bạn xem thử mấy sản phẩm này nhé:',
      ])
      : 'Mình chưa thấy sản phẩm nào khớp lắm. Bạn mô tả rõ hơn giúp mình nhé, ví dụ loại linh kiện hoặc ngân sách?'

  return { reply, products: matched.slice(0, MAX_PRODUCTS_RETURNED) }
}