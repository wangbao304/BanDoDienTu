import { chatWithGroq } from '../../utils/groqClient.js'
import { modelNho } from './config.js'
import { normalizeText, hasWord, safeParseJSON, PRODUCT_TERM_LIST, STRONG_PRODUCT_TERMS, WEAK_PRODUCT_TERMS } from './text.js'

// Câu hỏi về cửa hàng: chính sách, giao hàng, thanh toán, liên hệ, khuyến mãi, tài khoản (trả lời bằng SHOP_FACTS trong prompts.js)
const SHOP_INFO_TERMS = [
  'bao hanh', 'doi tra', 'tra hang', 'hoan tien', 'chinh sach', 'quy dinh', 'dieu khoan',
  'thanh toan', 'tra gop', 'chuyen khoan', 'cod', 'momo', 'hoa don', 'vat',
  'phi ship', 'phi giao', 'phi van chuyen', 'tien ship', 'mien phi ship', 'free ?ship', 'ship', 'giao hang', 'van chuyen', 'giao tan',
  'khuyen mai', 'giam gia', 'ma giam', 'voucher', 'coupon', 'uu dai', 'sale',
  'dia chi', 'o dau', 'lien he', 'so dien thoai', 'sdt', 'hotline', 'email', 'zalo', 'fanpage', 'gio mo cua', 'mo cua', 'dong cua', 'cua hang o',
  'cach dat', 'dat hang (?:the nao|nhu the nao|sao|kieu gi)', 'lam sao de (?:dat|mua)', 'cach mua', 'mua (?:hang )?(?:the nao|nhu the nao)',
  'huy don', 'huy dat', 'tai khoan', 'mat khau', 'dang ky', 'dang nhap',
]

// ─── Phân loại intent của tin nhắn ───────────────────────────────
export function detectIntent(message, history = []) {
  const m = normalizeText(message)
  const recentContext = normalizeText(history.slice(-4).map((turn) => turn.text || '').join(' '))
  const isPriceFollowUp = /(?:con|the|vay|neu vay|loai nao|cai nao)/.test(m)
    && /(?:gia|san pham|linh kien|cao nhat|dat nhat|thap nhat|re nhat)/.test(recentContext)
  if (isPriceFollowUp && /(?:thap nhat|re nhat|re hon|gia thap)/.test(m)) return 'cheapest_product'
  if (isPriceFollowUp && /(?:cao nhat|dat nhat|dat hon|gia cao)/.test(m)) return 'most_expensive_product'
  // Chào hỏi: chấp nhận gõ lệch (helo, hii, heyy, aloo...) nhưng chỉ khi tin nhắn ngắn,
  // để "chào shop, cho mình hỏi esp32" không bị nuốt mất câu hỏi
  if (m.length <= 30 && hasWord(m, ['xin chao', 'chao+', 'he+l+o+', 'hel+o+', 'hi+', 'hey+', 'alo+', 'a lo', 'bat dau',
    'shop oi', 'ad oi', 'co ai (?:o day )?khong', 'cho (?:minh|em|toi) hoi'])) return 'greeting'
  if (hasWord(m, ['cam on', 'thanks?', 'thank you', 'tam biet', 'bye', 'ok roi', 'khong can'])
    || /^(?:ok+|oke+|okay|da|vang|uh|u)$/.test(m.trim())) return 'thanks'

  // Khách bảo shop chọn giúp: "lấy đại 1 cái", "sản phẩm bất kì", "cái nào cũng được", "tùy shop"
  // Bỏ qua nếu đã nhắc tên linh kiện cụ thể (ví dụ "có cảm biến nào bất kì không")
  const wantsAnything = /(?:lay|chon|goi y|boc|cho|mua)\s+(?:dai|bua)\b|\bdai dai\b|bat (?:ki|ky|cu)\b|\bngau nhien\b|(?:cai|mon|gi|nao|san pham)\s+(?:nao\s+)?cung\s+(?:duoc|ok)\b|tuy (?:shop|ban|em)\b/.test(m)
  if (wantsAnything && !hasWord(m, STRONG_PRODUCT_TERMS)) return 'random_product'

  // Hỏi tiếp về sản phẩm vừa nhắc: "sản phẩm này dùng để làm gì?", "cái này cấp nguồn bao nhiêu?"
  const refersToPrevious = /\b(?:san pham|cai|con|em|mon|linh kien|module|cam bien|mach)\s+(?:nay|do|kia|vua roi)\b/.test(m)
    || /\b(?:no|cai nay|cai do)\b/.test(m)
  const asksAboutUse = /(?:dung de|lam gi|de lam|cong dung|tac dung|cach dung|cach su dung|thong so|hoat dong|nguyen ly|cap nguon|dien ap|ket noi|co gi|gia bao nhieu|bao nhieu tien|the nao|ra sao|tot khong|co tot|dung duoc|dung voi|tuong thich|bao hanh|con hang|tu van|noi them|noi ro|gioi thieu|chi tiet|thong tin|danh gia|review|co nen mua|nen mua)/.test(m)
  if (history.length > 0 && refersToPrevious && asksAboutUse) return 'product_followup'
  // Câu ngắn chỉ trỏ lại món vừa nhắc: "sản phẩm đó đi", "còn cái kia?"
  if (history.length > 0 && refersToPrevious && m.length <= 25 && !hasWord(m, PRODUCT_TERM_LIST)) return 'product_followup'
  // Hỏi thông số/công dụng mà không nêu tên món nào: hiểu là đang hỏi món vừa nhắc
  if (history.length > 0 && /^(?:the |vay |con )?(?:thong so|cong dung|dung de lam gi|gia bao nhieu|bao nhieu tien)/.test(m.trim())
    && !hasWord(m, PRODUCT_TERM_LIST)) return 'product_followup'
  // "còn hàng không?" mà không nêu tên món: hỏi về món vừa nhắc (chưa nhắc món nào thì bot hỏi lại là món nào)
  if (/\b(?:con hang|het hang|con khong|con ko)\b/.test(m) && !hasWord(m, PRODUCT_TERM_LIST)) return 'product_followup'

  // Hỏi bot là ai / làm được gì / shop bán gì → trả lời ngay, không cần gọi AI
  const asksWhoOrWhat = /\b(?:ban|shop|em)\s+(?:la\s+(?:ai|gi)|ten\s+gi)\b/.test(m)
    || /\b(?:shop|cua hang)\s+ban\s+gi\b/.test(m)
  const asksHelp = m.length <= 40
    && /(?:giup|ho tro|lam duoc|lam gi|biet gi|tu van)/.test(m)
    && /\bgi\b/.test(m)
    && !/(?:san pham|gia|mua|don hang)/.test(m) && !hasWord(m, PRODUCT_TERM_LIST)
  if (asksWhoOrWhat || asksHelp) return 'capabilities'

  // Khách hỏi lại độ chính xác của số liệu bot vừa đưa → trả lời thật thà, không cần AI
  if (/(?:chinh xac|dung khong|that khong|co chac|chac khong|tin duoc|so lieu|co dung)/.test(m)
    && !/(?:mua|tim|esp|arduino|sensor|cam bien|module|mach|gia bao nhieu)/.test(m)) return 'data_accuracy'

  // Muốn hoàn tiền / trả hàng cho đơn của mình, hoặc nêu mã đơn → agent tra đơn (trước shop_info)
  if (/\bdh\d{3,}/.test(m) || (/(?:hoan tien|tra hang|doi tra|doi hang)/.test(m)
    && /(?:\bdon\b|muon|cho (?:toi|minh|em)|yeu cau|giup)/.test(m))) return 'order_inquiry'

  // Đã nêu tên linh kiện ("esp32 có giảm giá không") thì vẫn đi tìm sản phẩm; prompt tìm hàng cũng có sẵn thông tin cửa hàng
  if (hasWord(m, SHOP_INFO_TERMS) && !hasWord(m, STRONG_PRODUCT_TERMS)) return 'shop_info'
  if (hasWord(m, ['don hang', 'don cua (?:toi|minh|em)', 'theo doi', 'track', 'order', 'kiem tra don', 'bao gio (?:toi|giao)'])) return 'order_inquiry'
  if (/(?:ban chay|ban nhieu|mua nhieu nhat|tieu thu nhieu|doanh so cao)/.test(m)) return 'best_selling_products'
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

// ─── Nhờ AI phân loại câu mơ hồ: chuyện của shop hay ngoài lề ────
// Trả về 'product_search' hoặc 'general'. Lỗi/thiếu key thì giữ cách cũ (product_search).
export async function resolveAmbiguousIntent(message, history = []) {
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
      model: modelNho(), // phân loại là việc dễ: dùng model nhỏ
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
