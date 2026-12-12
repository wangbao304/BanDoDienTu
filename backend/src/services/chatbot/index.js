/**
 * Chatbot tư vấn bán hàng.
 *
 * Luồng xử lý một tin nhắn:
 *   1. detectIntent: đoán ý định bằng luật (regex, từ khóa). Câu mơ hồ thì hỏi AI phân loại.
 *   2. Ý định đơn giản (chào, cảm ơn, rẻ nhất, bán chạy...) → trả lời ngay, không gọi AI.
 *   3. Còn lại → lấy sản phẩm liên quan từ MongoDB, ghép prompt, gọi Groq AI (trả về JSON).
 *   4. AI lỗi hoặc thiếu API key → tự tìm hàng và trả lời bằng câu có sẵn.
 */
import SanPham from '../../models/SanPham.js'
import { getSanPhamBanChay } from '../thongKeService.js'
import { AppError } from '../../utils/appError.js'
import { chatWithGroq } from '../../utils/groqClient.js'
import { MAX_HISTORY_TURNS, MAX_PRODUCTS_RETURNED } from './config.js'
import { pick, normalizeText, safeParseJSON } from './text.js'
import { extractPriceInfo, buildPriceFilter, filterByPrice } from './price.js'
import { detectIntent, resolveAmbiguousIntent } from './intent.js'
import { formatProductList, buildSystemPrompt, SHOP_FACTS } from './prompts.js'
import {
  findProducts, IN_STOCK, loadRelevantProducts, loadContextProducts, searchProductsFallback,
} from './productSearch.js'
import {
  buildGreeting, replyThanks, replyCapabilities, replyDataAccuracy, replyUnclear, replyOffTopic,
  describeProductWithoutAI, RANDOM_PRODUCT_REPLIES, PRICE_SORT_REPLIES, LAG_REPLY, ASK_WHICH_PRODUCT,
  EMPTY_REPLIES, replyBestSelling,
} from './replies.js'

const textOnly = (reply) => ({ reply, products: [] })
// Bảng thông tin cửa hàng cho khách đọc (bỏ dòng dặn AI ở đầu)
const SHOP_FACTS_TEXT = 'Thông tin cửa hàng TechParts:\n' + SHOP_FACTS.split('\n').slice(1).join('\n')

// ─── Các ý định trả lời ngay, không cần AI ───────────────────────

// Khách bảo shop chọn đại: bốc ngẫu nhiên vài món còn hàng (có tôn trọng mức giá nếu khách nói)
async function answerRandomProduct(message) {
  const sampled = await SanPham.aggregate([
    { $match: { ...IN_STOCK, ...buildPriceFilter(extractPriceInfo(message)) } },
    { $sample: { size: 3 } },
    { $project: { _id: 1 } },
  ])
  if (!sampled.length) {
    return textOnly(EMPTY_REPLIES.random)
  }
  const products = await findProducts({ _id: { $in: sampled.map((item) => item._id) } })
  return { reply: pick(RANDOM_PRODUCT_REPLIES), products }
}

// Rẻ nhất / đắt nhất (1 món) hoặc giá thấp / giá cao (3 món)
async function answerByPrice(intent) {
  const isLow = intent === 'cheapest_product' || intent === 'low_priced_products'
  const limit = intent === 'cheapest_product' || intent === 'most_expensive_product' ? 1 : 3
  const products = await findProducts(IN_STOCK).sort({ gia_ban: isLow ? 1 : -1 }).limit(limit)
  return products.length
    ? { reply: pick(PRICE_SORT_REPLIES[intent]), products }
    : textOnly(EMPTY_REPLIES.price)
}

// Sản phẩm bán chạy, dựa trên số lượng trong đơn hàng
async function answerBestSelling(message) {
  const m = normalizeText(message)
  const requestedCount = Number(m.match(/(?:top|hang|so)?\s*(\d+)\s*(?:san pham|mat hang)?/)?.[1])
  const limit = requestedCount ? Math.min(requestedCount, 5) : /(?:nhat|nhieu nhat)/.test(m) ? 1 : MAX_PRODUCTS_RETURNED
  const ranking = await getSanPhamBanChay(limit)
  if (!ranking.length) {
    return textOnly(EMPTY_REPLIES.bestSellingNoOrders)
  }

  const found = await findProducts({ _id: { $in: ranking.map((item) => item._id) }, trang_thai: true })
  const products = ranking
    .map((item) => {
      const product = found.find((p) => p._id.toString() === item._id.toString())
      return product ? { ...product.toObject(), da_ban: item.da_ban } : null
    })
    .filter(Boolean)
  if (!products.length) return textOnly(EMPTY_REPLIES.bestSellingNoProducts)

  return { reply: replyBestSelling(products), products }
}

// Bảng tra: ý định → hàm trả lời nhanh
const QUICK_ANSWERS = {
  greeting: () => textOnly(buildGreeting()),
  thanks: () => textOnly(replyThanks()),
  capabilities: () => textOnly(replyCapabilities()),
  data_accuracy: () => textOnly(replyDataAccuracy()),
  random_product: answerRandomProduct,
  cheapest_product: (_m, intent) => answerByPrice(intent),
  most_expensive_product: (_m, intent) => answerByPrice(intent),
  low_priced_products: (_m, intent) => answerByPrice(intent),
  high_priced_products: (_m, intent) => answerByPrice(intent),
  best_selling_products: answerBestSelling,
}

// ─── Trả lời khi không dùng được AI (thiếu key hoặc Groq lỗi) ────
async function replyWithoutAI(intent, message, priceInfo, contextProducts = []) {
  if (intent === 'product_followup') return textOnly(describeProductWithoutAI(contextProducts))
  if (intent === 'product_search' || intent === 'technical') return searchProductsFallback(message, priceInfo)
  // Câu xã giao / ngoài lề: đáp như nhân viên thật thay vì báo "không hiểu"
  if (intent === 'general') return textOnly(replyOffTopic(message))
  // Hỏi thông tin cửa hàng mà AI lỗi: đưa luôn bảng thông tin cửa hàng
  if (intent === 'shop_info' || intent === 'order_inquiry') return textOnly(SHOP_FACTS_TEXT)
  return textOnly(replyUnclear())
}

// Lịch sử hội thoại gần nhất + tin nhắn mới, theo định dạng của API chat
function buildMessages(systemPrompt, history, message) {
  const turns = history
    .slice(-MAX_HISTORY_TURNS)
    .filter((turn) => turn.role && turn.text)
    .map((turn) => ({ role: turn.role === 'user' ? 'user' : 'assistant', content: turn.text }))
  return [{ role: 'system', content: systemPrompt }, ...turns, { role: 'user', content: message }]
}

// Lấy sản phẩm theo mã AI gợi ý: chỉ nhận mã có trong danh sách đã đưa cho AI, giữ thứ tự AI chọn
async function productsFromCodes(codes, allowedProducts) {
  const allowed = new Set(allowedProducts.map((p) => p.ma_san_pham))
  const picked = codes.filter((code) => allowed.has(code)).slice(0, MAX_PRODUCTS_RETURNED)
  const matched = await findProducts({ ...IN_STOCK, ma_san_pham: { $in: picked } })
  return picked.map((code) => matched.find((p) => p.ma_san_pham === code)).filter(Boolean)
}

// ─── Hàm chat chính ──────────────────────────────────────────────
export async function chat({ message, history = [] }) {
  if (!message?.trim()) throw new AppError('Thiếu nội dung tin nhắn', 400)

  let intent = detectIntent(message, history)
  if (intent === 'shop_maybe') intent = await resolveAmbiguousIntent(message, history)

  if (QUICK_ANSWERS[intent]) return QUICK_ANSWERS[intent](message, intent)

  // Chuẩn bị sản phẩm đưa vào prompt
  let relevantProducts = []
  let priceInfo = null
  if (intent === 'product_followup') {
    // "sản phẩm này", "cái này": lấy lại món đang được nhắc từ hội thoại
    relevantProducts = await loadContextProducts(history)
    if (!relevantProducts.length) return textOnly(ASK_WHICH_PRODUCT)
  } else if (intent !== 'general') {
    // Câu ngoài lề/xã giao (general) thì khỏi lục kho
    ({ products: relevantProducts, priceInfo } = await loadRelevantProducts(message, history))
  }

  const productList = formatProductList(relevantProducts, intent === 'product_followup' ? 400 : 60)
  const messages = buildMessages(buildSystemPrompt(intent, productList, priceInfo), history, message)

  // Thiếu API key: vẫn trả lời được bằng tìm kiếm cục bộ thay vì báo lỗi 500
  if (!process.env.GROQ_API_KEY) {
    console.error('GROQ_API_KEY is not set!')
    return replyWithoutAI(intent, message, priceInfo, relevantProducts)
  }

  let rawContent
  try {
    rawContent = await chatWithGroq({
      messages,
      temperature: 0.8, // nhích lên một chút để câu chữ có duyên, đỡ khô
      max_tokens: 800,
      json: true,
    })
  } catch (err) {
    console.warn('Groq AI error, falling back to local search:', err.message)
    return replyWithoutAI(intent, message, priceInfo, relevantProducts)
  }

  const parsed = safeParseJSON(rawContent)
  if (!parsed) {
    // AI không trả JSON: dùng luôn chữ AI viết nếu ngắn, không thì xin lỗi
    return textOnly(typeof rawContent === 'string' && rawContent.length < 500 ? rawContent : LAG_REPLY)
  }

  let reply = parsed.reply || LAG_REPLY
  let products = []
  const wantsProducts = intent === 'product_search' || intent === 'technical'
  if (wantsProducts && Array.isArray(parsed.product_codes) && parsed.product_codes.length > 0) {
    products = await productsFromCodes(parsed.product_codes, relevantProducts)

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
