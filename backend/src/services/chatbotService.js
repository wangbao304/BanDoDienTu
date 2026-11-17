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

// ─── "Hồn" của bot: câu ngoài lề, mẹo nhỏ cho dân làm mạch ───────
const MAKER_TIPS = [
  'Tiện nhắc: chân GPIO của ESP32 chạy mức 3.3V, đừng nối thẳng 5V vào kẻo cháy chip đó.',
  'Tiện nhắc: hàn xong nhớ soi kỹ có chập chân không rồi hẵng cấp nguồn, tiết kiệm được cả một con chip.',
  'Mẹo nhỏ: mạch chạy chập chờn thì kiểm tra nguồn trước, rất nhiều ca là do nguồn yếu chứ không phải code sai.',
  'Mẹo nhỏ: nhớ nối chung GND giữa các module, thiếu cái này là kiểu gì cũng đọc ra số liệu lung tung.',
  'Lời khuyên thật lòng: mua dư vài con trở với dây jumper, lúc cần mới thấy quý.',
  'Tip nhỏ: đọc datasheet trước khi cắm, mất 5 phút mà đỡ mất nguyên buổi tối ngồi debug.',
]

// Giờ hiện tại theo múi giờ Việt Nam (0-23)
function getVietnamHour() {
  const hour = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date())
  return Number(hour) % 24
}

// Câu chào có thêm một chút ngoài lề theo khung giờ
function buildGreeting() {
  const h = getVietnamHour()
  const byTime =
    h < 5
      ? [
        'Khuya rồi mà vẫn mày mò mạch, đúng chất dân làm điện tử luôn. Bạn đang tìm linh kiện gì để mình xem giúp nhé?',
        'Giờ này còn thức là chắc dự án đang vào đoạn hay rồi nhỉ? TechParts nghe đây, bạn cần gì cứ nói.',
      ]
      : h < 11
        ? [
          'Chào buổi sáng! Cà phê xong chưa, hay vừa cầm mỏ hàn lên là nhắn mình luôn? Bạn cần tìm gì nè?',
          'Sáng sớm đã lo dự án, mình nể đó. Bạn đang cần linh kiện gì vậy?',
        ]
        : h < 14
          ? [
            'Chào bạn, giờ nghỉ trưa mà vẫn ghé cửa hàng linh kiện, chắc dự án đang ngứa tay lắm. Bạn cần tìm gì?',
          ]
          : h < 18
            ? [
              'Chào bạn! Buổi chiều là lúc hợp để mày mò mạch lắm. Hôm nay bạn định làm gì vậy?',
            ]
            : [
              'Chào bạn, tối rồi, giờ vàng của dân làm mạch đây. Bạn đang định làm dự án gì thế?',
            ]

  return pick([
    ...byTime,
    'Chào bạn! TechParts nghe đây, bạn đang tìm linh kiện gì để mình xem giúp nhé?',
    'Hi bạn, hôm nay bạn định làm dự án gì vậy? Nói mình nghe thử.',
  ])
}

function normalizeText(text = '') {
  return text
    .toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}

// ─── Nhận diện từ khóa theo ranh giới từ (tránh khớp nhầm chữ nằm trong từ khác) ───
// Dùng trên chuỗi đã normalizeText (chữ thường, không dấu)
const hasWord = (text, list) =>
  new RegExp(`(?:^|[^a-z0-9])(?:${list.join('|')})(?![a-z0-9])`).test(text)

// Từ khóa cho biết khách đang nói về linh kiện
const PRODUCT_TERM_LIST = [
  'arduino', 'esp\\d*', 'raspberry', 'rasp', 'stm\\d*', 'sensor', 'cam bien', 'module', 'mach',
  'linh kien', 'relay', 'servo', 'motor', 'dong co', 'led', 'oled', 'lcd', 'pin', 'nguon',
  'dien tro', 'tu dien', 'transistor', 'mosfet', 'jumper', 'breadboard', 'buzzer', 'nut nhan',
  'bien tro', 'lora', 'rfid', 'gps', 'camera', 'pir', 'dht\\d*', 'mpu\\d*', 'l298n?',
  'hc-?sr\\d*', 'ultrasonic', 'sieu am', 'wifi', 'bluetooth',
]
const hasProductTerm = (text) => hasWord(normalizeText(text), PRODUCT_TERM_LIST)

// Từ khóa "chắc chắn" là linh kiện: đi thẳng tìm sản phẩm, không cần hỏi AI
const STRONG_PRODUCT_TERMS = [
  'arduino', 'esp\\d*', 'raspberry', 'rasp', 'stm\\d*', 'sensor', 'cam bien', 'module',
  'linh kien', 'relay', 'servo', 'motor', 'oled', 'lcd', 'transistor', 'mosfet', 'jumper',
  'breadboard', 'buzzer', 'dien tro', 'tu dien', 'bien tro', 'lora', 'rfid', 'pir',
  'dht\\d*', 'mpu\\d*', 'l298n?', 'hc-?sr\\d*', 'ultrasonic', 'sieu am',
]
// Từ khóa "mơ hồ": cũng có thể là chuyện đời thường (pin điện thoại, đau tim mạch, nguồn gốc...)
const WEAK_PRODUCT_TERMS = [
  'mach', 'led', 'pin', 'nguon', 'camera', 'gps', 'wifi', 'bluetooth', 'dong co', 'nut nhan',
]

// Chỉ giữ sản phẩm thực sự khớp với từ khóa khách nói (ít nhất một nửa số từ khóa),
// tránh trả về sản phẩm chỉ vì trùng một từ vu vơ trong mô tả
function rankByRelevance(products, keywords) {
  const terms = [...new Set(keywords.map(normalizeText))].filter((w) => w.length >= 2)
  if (!terms.length) return products
  const need = Math.max(1, Math.ceil(terms.length / 2))
  return products
    .map((p) => {
      const hay = normalizeText(
        `${p.ten_san_pham} ${p.ma_san_pham} ${p.danh_muc_id?.ten_danh_muc || ''} ${p.mo_ta || ''}`,
      )
      return { p, hits: terms.filter((t) => hay.includes(t)).length }
    })
    .filter((x) => x.hits >= need)
    .sort((a, b) => b.hits - a.hits)
    .map((x) => x.p)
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
  // Chào hỏi: chấp nhận gõ lệch (helo, hii, heyy, aloo...) nhưng chỉ khi tin nhắn ngắn,
  // để "chào shop, cho mình hỏi esp32" không bị nuốt mất câu hỏi
  if (m.length <= 30 && hasWord(m, ['xin chao', 'chao+', 'he+l+o+', 'hel+o+', 'hi+', 'hey+', 'alo+', 'a lo', 'bat dau'])) return 'greeting'
  if (hasWord(m, ['cam on', 'thanks?', 'thank you', 'tam biet', 'bye', 'ok roi', 'khong can'])) return 'thanks'

  // Khách bảo shop chọn giúp: "lấy đại 1 cái", "sản phẩm bất kì", "cái nào cũng được", "tùy shop"
  // Bỏ qua nếu đã nhắc tên linh kiện cụ thể (ví dụ "có cảm biến nào bất kì không")
  const wantsAnything = /(?:lay|chon|goi y|boc|cho|mua)\s+(?:dai|bua)\b|\bdai dai\b|bat (?:ki|ky|cu)\b|\bngau nhien\b|(?:cai|mon|gi|nao|san pham)\s+(?:nao\s+)?cung\s+(?:duoc|ok)\b|tuy (?:shop|ban|em)\b/.test(m)
  if (wantsAnything && !hasWord(m, STRONG_PRODUCT_TERMS)) return 'random_product'

  // Hỏi tiếp về sản phẩm vừa nhắc: "sản phẩm này dùng để làm gì?", "cái này cấp nguồn bao nhiêu?"
  const refersToPrevious = /\b(?:san pham|cai|con|em|mon|linh kien|module|cam bien|mach)\s+(?:nay|do|kia|vua roi)\b/.test(m)
    || /\b(?:no|cai nay|cai do)\b/.test(m)
  const asksAboutUse = /(?:dung de|lam gi|de lam|cong dung|tac dung|cach dung|cach su dung|thong so|hoat dong|nguyen ly|cap nguon|dien ap|ket noi)/.test(m)
  if (history.length > 0 && refersToPrevious && asksAboutUse) return 'product_followup'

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

  if (hasWord(m, ['don hang', 'theo doi', 'track', 'van chuyen', 'giao hang', 'ship', 'order', 'kiem tra don'])) return 'order_inquiry'
  if (hasWord(m, ['bao hanh', 'doi tra', 'hoan tien', 'chinh sach', 'quy dinh', 'dieu khoan', 'thanh toan'])) return 'policy'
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
  // Nói về giá: phải có đơn vị tiền (k, đ, vnd...) hoặc số từ 4 chữ số, tránh nhầm "từ 5 giờ", "trên 3 người"
  if (/(?:^|[^a-z0-9])(?:duoi|toi da|khong qua|tren|hon|tu|tam|khoang)\s*\d+\s*(?:k|d|vnd|nghin|ngan)(?![a-z0-9])/.test(m)
    || /(?:^|[^a-z0-9])(?:duoi|toi da|khong qua|tren|hon|tu|tam|khoang)\s*\d{4,}/.test(m)) return 'product_search'
  if (hasWord(m, ['cai dat', 'huong dan', 'su dung', 'ket noi', 'loi', 'fix', 'sua', 'khong hoat dong', 'code', 'lap trinh'])
    && hasWord(m, [...PRODUCT_TERM_LIST, 'dien tu'])) return 'technical'

  // "mua" và "mưa" giống nhau khi bỏ dấu, nên kiểm tra động từ mua/tìm trên chữ gốc còn dấu
  const buyVerb = /(?<![\p{L}\d])(?:mua|tìm|tim|đặt hàng|dat hang)(?![\p{L}\d])/u.test(message.toLowerCase())
  if (hasWord(m, ['san pham', ...STRONG_PRODUCT_TERMS])) return 'product_search'
  // Chỉ có động từ mua/tìm hoặc từ khóa mơ hồ: chưa chắc là chuyện của shop, để AI phân loại (xem resolveAmbiguousIntent)
  if (buyVerb || hasWord(m, WEAK_PRODUCT_TERMS)) return 'shop_maybe'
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
    'hôm', 'hom', 'nay', 'thời', 'thoi', 'tiết', 'tiet', 'như', 'nhu', 'thế', 'the', 'bạn', 'biết', 'biet',
    'hỏi', 'hoi', 'thể', 'giúp', 'giup', 'xin', 'chào', 'chao', 'ạ', 'nhé', 'nhe', 'nha', 'đi', 'di',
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

      const rankedText = rankByRelevance(textResults, searchTerms)
      if (rankedText.length > 0) return { products: rankedText.slice(0, 12), priceInfo }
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

    const rankedRegex = rankByRelevance(regexResults, searchTerms)
    if (rankedRegex.length > 0) return { products: rankedRegex.slice(0, 12), priceInfo }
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
function formatProductList(products, descLimit = 60) {
  if (!products.length) return '(Không có sản phẩm phù hợp trong kho)'
  return products
    .map((p) => {
      const discount =
        p.gia_goc && p.gia_goc > p.gia_ban
          ? ` [Giảm ${Math.round((1 - p.gia_ban / p.gia_goc) * 100)}%]`
          : ''
      const desc = p.mo_ta ? ` | ${p.mo_ta.slice(0, descLimit)}` : ''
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
• Xưng "mình", gọi khách là "bạn". Nói như một anh/chị nhân viên mê điện tử, từng cháy chip, từng hàn lỗi, giờ ngồi tư vấn cho người cùng đam mê. Tự nhiên, ấm áp, không như máy.
• Trả lời đúng trọng tâm câu vừa hỏi trước, ngắn gọn. Không tự giới thiệu lại, không lặp câu mở đầu của các lượt trước.
• Không nói "Tôi là trợ lý AI" trừ khi khách hỏi. Dùng emoji tối đa 1 cái, hoặc không dùng.
• Câu xã giao nhỏ (nghe không, còn đó không, bạn làm được gì): đáp ngắn, tự nhiên rồi hỏi nhẹ khách cần gì.

CHẤT RIÊNG (để câu trả lời có hồn):
• Thỉnh thoảng (khoảng 1 trong 3 lượt, không phải lượt nào cũng có) thêm MỘT câu ngoài lề rất ngắn ở cuối: một mẹo nhỏ cho dân làm mạch (nguồn, GND chung, mức điện áp 3.3V/5V, hàn xong nên soi chập), một câu đùa nhẹ về chuyện cháy chip/debug thâu đêm, hoặc một lời động viên dự án của khách.
• Câu ngoài lề luôn đứng SAU phần trả lời chính, không được che mất phần chính. Không lặp lại cùng một mẹo hay cùng một kiểu đùa so với các lượt trước.
• Chỉ nói mẹo mà bạn chắc chắn đúng. Tuyệt đối không bịa thông số, giá, số liệu để cho vui.
• Khi khách đang bực, khiếu nại, hỏi về đơn hàng có vấn đề hoặc lỗi nghiêm trọng: bỏ hết ngoài lề, nghiêm túc và đồng cảm trước.
• Khách đang cần gấp, hỏi cụ thể, hoặc nhắn rất ngắn: ưu tiên trả lời nhanh, bỏ ngoài lề.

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

Chào khách thân thiện, có thể kèm một câu nhỏ cho vui, rồi hỏi khách đang cần tìm gì hoặc định làm dự án gì.
${jsonFormat}`
  }

  // Intent: cảm ơn / kết thúc
  if (intent === 'thanks') {
    return `Bạn là nhân viên tư vấn của ${storeInfo}

Đáp lại ngắn gọn, thân thiện, có thể chúc khách làm dự án suôn sẻ, rồi mời khách hỏi thêm nếu cần.
${jsonFormat}`
  }
  // Intent: câu hỏi chung / xã giao / tình huống ngoài kịch bản
if (intent === 'general') {
  return `Bạn là nhân viên tư vấn của ${storeInfo}

Bạn không chỉ trả lời theo kịch bản có sẵn, mà còn biết xử lý các tình huống bất ngờ một cách tự nhiên và có suy nghĩ.

CÁCH SUY NGHĨ TRƯỚC KHI TRẢ LỜI (bắt buộc làm nội bộ, không viết ra):
1. Khách đang muốn gì thực sự? (tâm sự, hỏi kiến thức, than thở, tò mò, khiếu nại, hỏi ngoài lề, hay đang cần hỗ trợ?)
2. Câu này có liên quan đến linh kiện / dự án điện tử không?
3. Mình có đủ thông tin để trả lời chắc chắn không?
4. Nên ưu tiên đồng cảm trước, hay đi thẳng vào thông tin?

NGUYÊN TẮC XỬ LÝ:
• Ưu tiên đáp đúng cảm xúc và ý định của khách trước (1 câu ngắn).
• Sau đó mới quyết định có nên kéo về chuyên môn linh kiện hay không.
• Nếu có thể nối sang chuyện linh kiện / dự án một cách tự nhiên và không gượng → hãy nối.
• Nếu hoàn toàn ngoài chuyên môn → nói thẳng là mình không rành, giữ thái độ dễ chịu, rồi mở cửa hỏi khách còn cần gì không.
• Khi không chắc chắn thông tin → nói thật là chưa chắc, tuyệt đối không bịa.
• Không bao giờ dùng các câu kiểu: "tôi không được lập trình để...", "tôi chỉ là AI", "tôi không thể trả lời ngoài phạm vi".

CÁC TRƯỜNG HỢP CỤ THỂ:
• Hỏi bạn là ai / làm được gì: Trả lời ngắn gọn, tự nhiên rằng mình hỗ trợ tìm & chọn linh kiện, xem giá, tư vấn cơ bản, và giải đáp về đơn hàng – bảo hành – đổi trả. Rồi hỏi khách đang làm dự án gì.
• Hỏi lại độ chính xác thông tin vừa đưa: Nói thật là giá và tồn kho lấy từ hệ thống cửa hàng tại thời điểm trả lời, có thể thay đổi. Nên mở trang sản phẩm xem lại trước khi đặt. Thông số kỹ thuật nên đối chiếu thêm datasheet.
• Chuyện xã giao nhỏ (hỏi thăm, khen, than mệt, kể dự án...): Đáp tự nhiên, có chút duyên, 1-2 câu, rồi hỏi nhẹ khách cần gì hoặc dự án đang tới đâu.
• Câu hoàn toàn ngoài lề (thời tiết, học tập, chuyện đời, chính trị...): Đáp như một nhân viên thật đang đứng quầy. Cho khách thấy mình có lắng nghe, nói thẳng là mảng đó mình không rành, có thể gợi ý cách tự tra cứu nhanh, rồi hỏi khách còn cần hỗ trợ gì về linh kiện không.
• Khi khách đang bực, stress hoặc gặp vấn đề: Ưu tiên đồng cảm trước, bỏ hết ngoài lề và mẹo vặt.

QUY TẮC ĐỊNH DẠNG:
• product_codes luôn để [].
• Chỉ trả về đúng JSON, không thêm chữ nào khác.
${jsonFormat}`
}

  // Intent: hỏi đơn hàng
  if (intent === 'order_inquiry') {
    return `Bạn là nhân viên tư vấn của ${storeInfo}

Khách đang hỏi về đơn hàng, nên giữ giọng nghiêm túc và đồng cảm, không đùa. Hướng dẫn khách:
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
Nói rõ ràng, đúng thông tin, không thêm điều kiện nào ngoài các thông tin trên.
${jsonFormat}`
  }

  // Intent: hỗ trợ kỹ thuật
  if (intent === 'technical') {
    return `Bạn là nhân viên tư vấn kỹ thuật của ${storeInfo}

DANH SÁCH SẢN PHẨM CÓ THỂ LIÊN QUAN:
${productList}

Trả lời câu hỏi kỹ thuật về linh kiện điện tử như một người từng gặp đúng lỗi đó: đồng cảm một câu ngắn nếu khách đang bí, rồi đi vào cách xử lý. Gợi ý sản phẩm phù hợp nếu có trong danh sách.
${jsonFormat}`
  }

  // Intent: khách hỏi tiếp về sản phẩm vừa được nhắc ("sản phẩm này dùng để làm gì?")
  if (intent === 'product_followup') {
    return `Bạn là nhân viên tư vấn kỹ thuật của ${storeInfo}

Khách đang hỏi tiếp về sản phẩm vừa được nhắc trong cuộc trò chuyện. Sản phẩm đó nằm trong danh sách dưới đây (món đầu tiên là món liên quan nhất):
${productList}

CÁCH TRẢ LỜI:
• Nêu tên sản phẩm rồi giải thích công dụng bằng lời dễ hiểu, dựa trên mô tả trong danh sách.
• Nếu mô tả quá ngắn, được giải thích thêm kiến thức chung về LOẠI linh kiện đó (ví dụ cảm biến PIR dùng để phát hiện chuyển động của người), kèm 1-2 ví dụ ứng dụng thực tế như bật đèn tự động hay báo trộm.
• Không bịa thông số cụ thể (điện áp, khoảng cách, kích thước) nếu danh sách không ghi. Muốn nói số liệu thì khuyên khách xem trang sản phẩm hoặc datasheet.
• Cuối câu hỏi nhẹ khách định dùng cho dự án gì để mình tư vấn thêm.
• product_codes luôn là [] vì thẻ sản phẩm đã hiện ở trên rồi.
${jsonFormat}`
  }

  // Intent: câu hỏi chung / xã giao
  if (intent === 'general') {
    return `Bạn là nhân viên chăm sóc khách hàng của ${storeInfo}.
• Khách hỏi bạn là ai hoặc giúp được gì: trả lời ngắn, tự nhiên rằng bạn hỗ trợ tìm và chọn linh kiện, xem giá, và giải đáp về đơn hàng, bảo hành, đổi trả, giao hàng. Rồi hỏi khách đang làm dự án gì.
• Khách hỏi lại số liệu, giá hay thông tin bạn vừa đưa có chính xác không: nói thật là giá và tồn kho lấy từ hệ thống cửa hàng nhưng có thể thay đổi, nên mở trang sản phẩm xem lại trước khi đặt; thông số kỹ thuật nên đối chiếu thêm ở mô tả hoặc datasheet. Không khẳng định tuyệt đối là đúng 100%.
• Khách hỏi tiếp về câu trả lời trước nhưng bạn không đủ thông tin để trả lời: nói thẳng là chưa chắc, rồi hỏi khách muốn hỏi sản phẩm nào.
• Chuyện xã giao nhỏ (hỏi thăm, khen, than mệt, kể chuyện dự án): đáp tự nhiên và có chút duyên, 1-2 câu, rồi hỏi khách cần gì hoặc dự án đang tới đâu.
• Câu hỏi về cửa hàng, đơn hàng, thanh toán, giao nhận, bảo hành, đổi trả, linh kiện: trả lời dựa trên thông tin cửa hàng ở trên. Nếu không có thông tin thì nói thẳng là mình chưa có, tuyệt đối không tự đoán.
• Câu ngoài lề hẳn (thời tiết, bài tập, chính trị, chuyện đời...): đáp như một nhân viên thật đang đứng quầy, 2-3 câu. Cho khách thấy mình có nghe, nói thẳng là mảng đó mình không rành, có thể chỉ khách cách tự tra nhanh (xem app, hỏi người rành), có thể nối nhẹ sang chuyện làm mạch cho tự nhiên, rồi hỏi khách cần tìm gì. Không máy móc, không nói "tôi không được lập trình", không từ chối cứng nhắc, không lên lớp, không bịa thông tin về chủ đề đó.
  Ví dụ khách hỏi thời tiết: "Ngồi trong shop nên mình cũng không biết ngoài trời sao nữa, bạn xem app cho chuẩn nha. Mà trời ẩm thì nhớ che mạch kẻo ướt. Bạn đang cần tìm gì không?"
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
• Nếu khách đang làm dự án cụ thể (xe điều khiển, nhà thông minh, trạm thời tiết...), có thể nhắc kèm một linh kiện hay lưu ý hay bị quên, nhưng chỉ gợi ý mã sản phẩm nằm trong danh sách.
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

// ─── Tìm lại sản phẩm đang được nhắc tới trong hội thoại ─────────
// Dùng khi khách nói "sản phẩm này", "cái này", "nó"...
async function loadContextProducts(history = []) {
  const recent = history.slice(-4)
  const selectFields = '_id ten_san_pham ma_san_pham gia_ban gia_goc mo_ta danh_muc_id so_luong_ton hinh_anh'

  // 1. Nếu frontend gửi kèm products trong history thì dùng luôn (chính xác nhất)
  const codes = []
  for (const turn of [...recent].reverse()) {
    if (!Array.isArray(turn.products)) continue
    for (const p of turn.products) {
      if (p?.ma_san_pham && !codes.includes(p.ma_san_pham)) codes.push(p.ma_san_pham)
    }
    if (codes.length) break
  }
  if (codes.length) {
    return SanPham.find({ ma_san_pham: { $in: codes.slice(0, 3) }, trang_thai: true })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select(selectFields)
  }

  // 2. Không có thì đoán theo tên/mã sản phẩm được nhắc trong 2 lượt gần nhất
  const text = recent.slice(-2).map((turn) => turn.text || '').join(' ')
  const keywords = [...new Set(extractKeywords(text))].slice(0, 8)
  if (!keywords.length) return []

  const baseFilter = { trang_thai: true }
  try {
    const textResults = await SanPham.find({ ...baseFilter, $text: { $search: keywords.join(' ') } })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select(selectFields)
      .sort({ score: { $meta: 'textScore' } })
      .limit(2)
    if (textResults.length > 0) return textResults
  } catch (_) { /* text index có thể chưa được tạo */ }

  const patterns = keywords.slice(0, 5).map((w) => new RegExp(w, 'i'))
  return SanPham.find({
    ...baseFilter,
    $or: [
      { ten_san_pham: { $in: patterns } },
      { ma_san_pham: { $in: patterns } },
    ],
  })
    .populate('danh_muc_id', 'ten_danh_muc')
    .select(selectFields)
    .limit(2)
}

// Trả lời công dụng sản phẩm từ mô tả trong DB khi không gọi được AI
function describeProductWithoutAI(products) {
  const p = products[0]
  if (!p) return 'Bạn đang hỏi về món nào vậy? Nói tên hoặc mã sản phẩm giúp mình nhé, mình xem liền.'
  const desc = p.mo_ta?.trim()
  if (desc) {
    return `**${p.ten_san_pham}**: ${desc}\n\nMuốn biết kỹ hơn về cách đấu nối hay thông số, bạn bấm "Xem" ở thẻ sản phẩm hoặc mở datasheet nhé.`
  }
  return `Mô tả chi tiết của ${p.ten_san_pham} mình chưa có sẵn. Bạn bấm "Xem" ở thẻ sản phẩm để đọc thông tin đầy đủ, hoặc kể mình nghe bạn định dùng cho dự án gì, mình tư vấn thêm nhé.`
}

// ─── Câu ngoài lề: đáp như nhân viên shop thật ───────────────────
// Dùng khi không gọi được AI. Ngắn, tự nhiên, rồi kéo nhẹ về chuyện cửa hàng.
function replyOffTopic(message) {
  const m = normalizeText(message)

  if (/(?:thoi tiet|troi (?:mua|nang|nong|lanh|dep)|nhiet do|du bao|co mua khong)/.test(m)) {
    return pick([
      'Thời tiết thì mình không rành, bạn xem app cho chuẩn nha. Mà trời ẩm hay mưa thì nhớ che mạch cẩn thận, nước vào là cháy đó. Bạn đang cần tìm linh kiện gì không?',
      'Ngồi trong shop nên mình cũng không biết ngoài trời ra sao nữa, bạn nhìn ra cửa sổ cho nhanh nè. Còn linh kiện thì cứ hỏi mình, bạn đang làm dự án gì vậy?',
    ])
  }

  if (/(?:ban la (?:nguoi|bot|ai)|nguoi that|chatbot|ban co phai|bot phai khong)/.test(m)) {
    return pick([
      'Mình là chatbot của TechParts, không phải người thật đâu bạn. Nhưng chuyện chọn linh kiện thì mình tư vấn nghiêm túc lắm. Bạn đang cần gì?',
      'Mình là chatbot hỗ trợ của TechParts nha. Có gì về linh kiện, giá hay đơn hàng bạn cứ hỏi, nếu mình không chắc thì mình sẽ nói thẳng.',
    ])
  }

  if (/(?:an com|an chua|ngu chua|an sang|an trua|an toi)/.test(m)) {
    return pick([
      'Mình là chatbot nên không phải ăn uống gì, nhưng cảm ơn bạn đã quan tâm nha. Còn bạn, hôm nay làm dự án tới đâu rồi?',
      'Cảm ơn bạn đã hỏi thăm, mình là chatbot nên khỏi lo chuyện ăn uống. Bạn nhớ ăn uống đầy đủ rồi hẵng cầm mỏ hàn nhé.',
    ])
  }

  if (/(?:khoe khong|khoe ko|dang lam gi|lam gi do|the nao roi)/.test(m)) {
    return pick([
      'Mình ổn, cảm ơn bạn đã hỏi thăm. Mình đang ngồi đây chờ khách nè. Bạn ghé shop tìm linh kiện hay chỉ xem thử vậy?',
      'Mình khỏe, cảm ơn bạn. Hôm nay bạn đang làm dự án gì, kể mình nghe thử?',
    ])
  }

  if (/(?:ke chuyen|chuyen cuoi|noi dua|dua di)/.test(m)) {
    return pick([
      'Chuyện dân làm mạch nè: hỏi bao giờ mạch chạy được thì trả lời "khi nào hết cắm nhầm chân". Bạn đang cần tìm linh kiện gì không?',
      'Mình kể chuyện thật: mạch chạy ngon lúc test, đem đi khoe thì tắt ngúm. Ai làm điện tử cũng từng qua. Bạn đang làm dự án gì vậy?',
    ])
  }

  if (/(?:gioi qua|hay qua|de thuong|duyet|tuyet voi|xin that)/.test(m)) {
    return pick([
      'Cảm ơn bạn, được khen mình vui lắm. Bạn cần mình tìm giúp linh kiện gì không?',
      'Hì, cảm ơn bạn nha. Bạn cứ nói dự án đang làm, mình tư vấn tiếp.',
    ])
  }

  // Tin nhắn quá ngắn / gõ lệch: hỏi lại nhẹ nhàng, đừng nói "không rành"
  if (m.replace(/\s/g, '').length <= 5) {
    return pick([
      'Mình chưa hiểu bạn nhắn gì, bạn nói lại giúp mình nhé. Bạn đang cần tìm linh kiện gì không?',
      'Hơi ngắn quá nên mình chưa bắt được ý bạn. Bạn muốn hỏi về linh kiện, giá hay đơn hàng vậy?',
    ])
  }

  return pick([
    'Chuyện này mình không rành thiệt, chuyên môn của mình chỉ nằm ở linh kiện điện tử thôi. Bạn có đang làm dự án nào cần tư vấn không?',
    'Mảng đó mình không rành nên không dám nói bừa. Còn linh kiện, giá hay đơn hàng thì hỏi mình thoải mái nhé.',
    'Cái này nằm ngoài chuyên môn của mình rồi bạn ơi. Mình rành nhất là Arduino, ESP32, cảm biến với mấy món linh kiện, bạn cần tìm gì không?',
  ])
}

// ─── Trả lời khi không dùng được AI (thiếu key hoặc Groq lỗi) ────
async function replyWithoutAI(intent, message, priceInfo, contextProducts = []) {
  if (intent === 'product_followup') {
    return { reply: describeProductWithoutAI(contextProducts), products: [] }
  }
  if (intent === 'product_search' || intent === 'technical') {
    return searchProductsFallback(message, priceInfo)
  }
  // Câu xã giao / ngoài lề: đáp như nhân viên thật thay vì báo "không hiểu"
  if (intent === 'general') {
    return { reply: replyOffTopic(message), products: [] }
  }
  return {
    reply: pick([
      'Mình chưa hiểu rõ ý bạn lắm, bạn nói cụ thể hơn giúp mình nhé. Bên mình hỗ trợ về linh kiện, đơn hàng và chính sách của TechParts.',
      'Bạn có thể nói rõ hơn một chút không? Ví dụ bạn cần tìm linh kiện gì, hay muốn hỏi về đơn hàng, bảo hành.',
    ]),
    products: [],
  }
}

// ─── Nhờ AI phân loại câu mơ hồ: chuyện của shop hay ngoài lề ────
// Trả về 'product_search' hoặc 'general'. Lỗi/thiếu key thì giữ cách cũ (product_search).
async function resolveAmbiguousIntent(message, history = []) {
  if (!process.env.GROQ_API_KEY) return 'product_search'

  const lastBot = [...history].reverse().find((t) => t.role !== 'user' && t.text)
  const context = lastBot ? `Tin nhắn trước của cửa hàng: "${lastBot.text.slice(0, 200)}"\n` : ''

  try {
    const raw = await chatWithGroq({
      messages: [
        {
          role: 'system',
          content: `Bạn phân loại tin nhắn khách gửi cho cửa hàng linh kiện điện tử TechParts (Arduino, ESP32, Raspberry Pi, cảm biến, module, robotics).
Trả về JSON đúng dạng {"label":"shop"} hoặc {"label":"offtopic"}.
- "shop": khách muốn mua/tìm/hỏi giá/hỏi công dụng linh kiện điện tử, hỏi về dự án điện tử, hoặc đang nối tiếp câu chuyện mua hàng ở tin nhắn trước.
- "offtopic": mọi thứ khác không liên quan linh kiện điện tử, ví dụ mua nhà, tìm việc, pin điện thoại, sức khỏe, học tập, chuyện đời, hỏi bâng quơ.
Chỉ trả về JSON, không giải thích.`,
        },
        { role: 'user', content: `${context}Tin nhắn khách: "${message.slice(0, 300)}"` },
      ],
      temperature: 0,
      max_tokens: 20,
      json: true,
    })
    const label = safeParseJSON(raw)?.label
    if (label === 'offtopic') return 'general'
    return 'product_search'
  } catch (err) {
    console.warn('Intent classifier error, defaulting to product_search:', err.message)
    return 'product_search'
  }
}

// ─── Hàm chat chính ──────────────────────────────────────────────
export async function chat({ message, history = [] }) {
  if (!message?.trim()) throw new AppError('Thiếu nội dung tin nhắn', 400)

  let intent = detectIntent(message, history)
  if (intent === 'shop_maybe') intent = await resolveAmbiguousIntent(message, history)

  // Các intent trả lời nhanh: không cần query DB, không cần gọi AI
  if (intent === 'greeting') {
    return {
      reply: buildGreeting(),
      products: [],
    }
  }
  if (intent === 'thanks') {
    const base = pick([
      'Không có gì đâu bạn, cần gì cứ nhắn mình nhé!',
      'Cảm ơn bạn đã ghé TechParts, chúc dự án chạy một phát ăn ngay, không cháy con nào nha.',
      'Ok bạn, khi nào cần thêm linh kiện cứ nhắn mình. Làm mạch vui nhé!',
      'Vui được giúp bạn! Có gì trục trặc lúc lắp ráp cứ quay lại hỏi mình.',
    ])
    // Khoảng một nửa số lần có thêm mẹo nhỏ tiễn khách
    const tip = Math.random() < 0.5 ? ` ${pick(MAKER_TIPS)}` : ''
    return {
      reply: `${base}${tip}`,
      products: [],
    }
  }
  if (intent === 'capabilities') {
    return {
      reply: pick([
        'Mình giúp bạn chọn linh kiện cho dự án như Arduino, ESP32, cảm biến, module, xem giá và còn hàng hay không, ngoài ra giải đáp về đơn hàng, bảo hành, đổi trả. Bạn đang định làm gì để mình tư vấn nhé?',
        'Nói ngắn gọn thì mình là người chỉ đường trong rừng linh kiện: tìm đồ, báo giá, so sánh mấy loại board, hỏi về đơn hàng hay bảo hành đều được hết. Bạn đang làm dự án gì vậy?',
        'Mình hỗ trợ tìm và chọn linh kiện điện tử, báo giá, kiểm tra còn hàng, và các thắc mắc về giao hàng, thanh toán, bảo hành. Bạn cứ kể nhu cầu, mình tư vấn cho, kể cả khi dự án mới chỉ là ý tưởng trong đầu.',
      ]),
      products: [],
    }
  }

  // Khách bảo shop chọn đại: bốc ngẫu nhiên vài món còn hàng (có tôn trọng mức giá nếu khách nói)
  if (intent === 'random_product') {
    const priceFilter = buildPriceFilter(extractPriceInfo(message))
    const sampled = await SanPham.aggregate([
      { $match: { trang_thai: true, so_luong_ton: { $gt: 0 }, ...(priceFilter || {}) } },
      { $sample: { size: 3 } },
      { $project: { _id: 1 } },
    ])
    if (!sampled.length) {
      return {
        reply: 'Mình định bốc đại cho bạn mà kho đang trống, chưa có món nào còn hàng để chọn. Bạn ghé lại sau nhé!',
        products: [],
      }
    }
    const products = await SanPham.find({ _id: { $in: sampled.map((item) => item._id) } })
      .populate('danh_muc_id', 'ten_danh_muc')
      .select('_id ten_san_pham ma_san_pham gia_ban gia_goc hinh_anh so_luong_ton danh_muc_id')
    return {
      reply: pick([
        'Bạn đã bảo đại thì mình bốc đại cho. Mấy món này đang còn hàng, xem thử có em nào hợp dự án không:',
        'Chiều ý bạn, mình rút đại vài món trong kho nè. Món nào ưng thì bấm "Xem", còn không thì kể mình nghe bạn định làm gì, mình chọn kỹ hơn:',
        'Ok, giao cho mình chọn. Đây là vài món đang còn hàng, biết đâu lại trúng ý bạn:',
      ]),
      products,
    }
  }

  if (intent === 'data_accuracy') {
    return {
      reply: pick([
        'Giá và số lượng tồn mình lấy trực tiếp từ kho của TechParts ngay lúc bạn hỏi nên khá sát thực tế. Muốn chắc chắn trước khi đặt, bạn bấm "Xem" để mở trang sản phẩm xem giá và tồn kho mới nhất nhé. Còn thông số kỹ thuật thì bạn nên đối chiếu thêm trên trang sản phẩm hoặc datasheet, cẩn thận một chút vẫn hơn.',
        'Giá, khuyến mãi và số lượng còn hàng mình lấy thẳng từ hệ thống của cửa hàng. Nhưng giá có thể thay đổi, nên trước khi đặt bạn mở trang sản phẩm xem lại cho chắc nhé. Thông số kỹ thuật bạn cũng nên kiểm tra thêm ở mô tả sản phẩm hoặc datasheet, dân làm mạch có thói quen này là tốt lắm.',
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

    const replies = {
      cheapest_product: [
        'Món rẻ nhất đang còn hàng đây. Giá này thì lỡ cháy chip cũng đỡ xót, ai làm mạch cũng có giai đoạn đó mà:',
        'Sản phẩm có giá thấp nhất hiện còn hàng nè, túi tiền sinh viên cũng yên tâm:',
      ],
      most_expensive_product: [
        'Món "chịu chơi" nhất của cửa hàng, giá cao nhất hiện còn hàng đây:',
        'Sản phẩm có giá cao nhất hiện còn hàng nè, đầu tư nghiêm túc cho dự án luôn:',
      ],
      low_priced_products: [
        'Mấy món giá mềm hiện còn hàng, thử nghiệm thoải mái không lo xót ví:',
        'Một số sản phẩm giá thấp đang còn hàng, hợp để mày mò thử nghiệm:',
      ],
      high_priced_products: [
        'Mấy món giá cao hiện còn hàng, thường là loại dành cho dự án nghiêm túc:',
        'Một số sản phẩm giá cao đang còn hàng, bạn xem thử nhé:',
      ],
    }

    return products.length
      ? { reply: pick(replies[intent]), products }
      : { reply: 'Hiện cửa hàng chưa có sản phẩm còn hàng để so sánh giá, kho đang trống hơi buồn thật.', products: [] }
  }

  if (intent === 'best_selling_products') {
    const requestedCount = Number(normalizeText(message).match(/(?:top|hang|so)?\s*(\d+)\s*(?:san pham|mat hang)?/)?.[1])
    const limit = requestedCount ? Math.min(requestedCount, 5) : /(?:nhat|nhieu nhat)/.test(normalizeText(message)) ? 1 : MAX_PRODUCTS_RETURNED
    const ranking = await getSanPhamBanChay(limit)
    if (!ranking.length) {
      return { reply: 'Hiện chưa có dữ liệu đơn hàng để xác định sản phẩm bán chạy, chắc cửa hàng chờ bạn làm khách hàng đầu tiên rồi.', products: [] }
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
      ? `Món được săn nhiều nhất hiện nay là **${products[0].ten_san_pham}**, đã bán ${products[0].da_ban} sản phẩm. Nhiều người chọn thì chắc cũng có lý do của nó.`
      : `Đây là ${products.length} sản phẩm bán chạy nhất theo số lượng trong đơn hàng, dân làm mạch đang chuộng mấy em này:`
    return { reply, products }
  }

  // Load sản phẩm thông minh
  let relevantProducts
  let priceInfo = null
  if (intent === 'product_followup') {
    // "sản phẩm này", "cái này": lấy lại món đang được nhắc từ hội thoại
    relevantProducts = await loadContextProducts(history)
    if (!relevantProducts.length) {
      return {
        reply: 'Bạn đang hỏi về món nào vậy? Nói tên hoặc mã sản phẩm giúp mình nhé, mình xem liền.',
        products: [],
      }
    }
  } else if (intent === 'general') {
    // Câu ngoài lề/xã giao: không cần lục kho, khỏi đưa sản phẩm vào prompt
    relevantProducts = []
  } else {
    const loaded = await loadRelevantProducts(message, history)
    relevantProducts = loaded.products
    priceInfo = loaded.priceInfo
  }
  const productList = formatProductList(relevantProducts, intent === 'product_followup' ? 400 : 60)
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
    return replyWithoutAI(intent, message, priceInfo, relevantProducts)
  }

  // Gọi Groq AI
  let rawContent = null
  try {
    rawContent = await chatWithGroq({
      messages,
      temperature: 0.8, // nhích lên một chút để câu chữ có duyên, đỡ khô
      max_tokens: 800,
      json: true,
    })
  } catch (err) {
    console.warn('Groq AI error, falling back to local search:', err.message, err.status ?? '', err.response?.data ?? err.error ?? '')
    return replyWithoutAI(intent, message, priceInfo, relevantProducts)
  }

  // Parse JSON response
  const parsed = safeParseJSON(rawContent)
  if (!parsed) {
    return {
      reply:
        typeof rawContent === 'string' && rawContent.length < 500
          ? rawContent
          : 'Mình đang hơi lag một chút, bạn thử hỏi lại giúp mình nhé!',
      products: [],
    }
  }

  let reply = parsed.reply || 'Mình đang hơi lag một chút, bạn thử hỏi lại giúp mình nhé!'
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
        reply = `Mình lục kho rồi mà chưa có món nào sát mức giá ${priceInfo.value.toLocaleString('vi-VN')}đ. Bạn thử nới ngân sách một chút hoặc nói rõ hơn về linh kiện cần tìm nhé, biết đâu có món thay thế ngon hơn!`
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
  const searchTermsFb = keywords.filter((word) => !/^\d+k?$/i.test(word) && !['k', 'vnd'].includes(word))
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
    matched = rankByRelevance(matched, searchTermsFb)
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

  matched = rankByRelevance(matched, searchTermsFb)

  // Chỉ dùng ngân sách để tìm hàng khi khách không nêu tên/category cụ thể.
  const hasSearchTerms = searchTermsFb.length > 0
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

  // Không khớp món nào, không nói giá, cũng không nhắc tới linh kiện: đây là câu ngoài lề, đừng trả lời như đi tìm hàng
  if (matched.length === 0 && !priceInfo && !hasProductTerm(message)) {
    return { reply: replyOffTopic(message), products: [] }
  }

  // Nêu tên sản phẩm trong câu trả lời để lượt sau khách hỏi "sản phẩm này..." thì bot biết đang nói món nào
  const topNames = matched.slice(0, 2).map((p) => `${p.ten_san_pham} (${p.ma_san_pham})`).join(' và ')
  const reply =
    matched.length > 0
      ? pick([
        `Mình lục kho thì thấy ${topNames} có thể hợp với bạn đây:`,
        `Bạn xem thử ${topNames} nhé, biết đâu trúng ý:`,
        `Có ${topNames} khá hợp với yêu cầu của bạn nè:`,
      ])
      : pick([
        'Mình lục kho mà chưa thấy món nào khớp lắm. Bạn mô tả rõ hơn giúp mình nhé, ví dụ loại linh kiện hoặc ngân sách, nhiều khi chỉ lệch một chữ là tìm không ra.',
        'Chưa thấy món nào đúng ý bạn trong kho. Bạn nói thêm loại linh kiện hoặc mức giá mong muốn, mình tìm lại cho kỹ hơn nha.',
      ])

  return { reply, products: matched.slice(0, MAX_PRODUCTS_RETURNED) }
}