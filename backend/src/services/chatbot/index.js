/**
 * Agent chăm sóc khách hàng.
 *
 * Luồng xử lý một tin nhắn:
 *   1. detectIntent: đoán ý định bằng luật (regex, từ khóa). Câu mơ hồ thì hỏi model nhỏ phân loại.
 *   2. Ý định đơn giản (chào, cảm ơn, rẻ nhất, bán chạy...) → trả lời ngay, không gọi AI.
 *   3. Câu hỏi chính sách đã có trong cache → trả luôn.
 *   4. Gọi AI, chọn model nhỏ/lớn theo độ khó (config.js):
 *      - Chính sách, đơn hàng, hỏi tiếp về SP → agent tự gọi công cụ (agent.js, tools.js)
 *      - Tìm hàng, kỹ thuật → AI trả JSON gồm câu trả lời + mã sản phẩm
 *   5. Soát câu trả lời (guard.js) rồi mới gửi khách. AI lỗi → trả lời bằng câu có sẵn.
 *   6. Ghi nhật ký lượt chat (log.js) để tra lại khi bot trả lời sai.
 */
import SanPham from '../../models/SanPham.js'
import { getSanPhamBanChay } from '../thongKeService.js'
import { AppError } from '../../utils/appError.js'
import { callGroq } from '../../utils/groqClient.js'
import { MAX_HISTORY_TURNS, MAX_PRODUCTS_RETURNED, chonModel } from './config.js'
import { runAgent } from './agent.js'
import { CONG_CU_THEO_Y_DINH } from './tools.js'
import { coCauLenhLa, soatCauTraLoi } from './guard.js'
import { layCache, luuCache } from './cache.js'
import { ghiNhatKy } from './log.js'
import { kiemTraHanMuc, MAX_MESSAGE_LENGTH } from './quota.js'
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
// Ý định được cache câu trả lời: không dính dữ liệu riêng của khách
const CACHE_INTENTS = new Set(['shop_info'])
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

// ─── Gọi AI ──────────────────────────────────────────────────────
// Nhánh agent: AI tự gọi công cụ (tra chính sách, tra đơn, ghi yêu cầu hoàn tiền), trả lời chữ thường
async function answerWithAgent(intent, messages, ctx, log) {
  const res = await runAgent({ messages, model: chonModel(intent), toolNames: CONG_CU_THEO_Y_DINH[intent], ctx })
  Object.assign(log, { model: res.model, cong_cu: res.congCu, token: res.token })
  return textOnly(res.reply || LAG_REPLY)
}

// Nhánh tìm hàng: AI trả JSON { reply, product_codes }, server tự lấy sản phẩm thật theo mã
async function answerWithProducts(intent, messages, relevantProducts, priceInfo, log) {
  const res = await callGroq({
    messages,
    model: chonModel(intent),
    temperature: 0.8, // nhích lên một chút để câu chữ có duyên, đỡ khô
    max_tokens: 800,
    json: true,
  })
  Object.assign(log, { model: res.model, token: res.usage })

  const parsed = safeParseJSON(res.content)
  if (!parsed) {
    // AI không trả JSON: dùng luôn chữ AI viết nếu ngắn, không thì xin lỗi
    return textOnly(res.content && res.content.length < 500 ? res.content : LAG_REPLY)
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

// ─── Trả lời một tin nhắn ────────────────────────────────────────
async function answer(message, history, user, log) {
  let intent = detectIntent(message, history)
  if (intent === 'shop_maybe') intent = await resolveAmbiguousIntent(message, history)
  log.y_dinh = intent

  if (QUICK_ANSWERS[intent]) return QUICK_ANSWERS[intent](message, intent)

  // Câu hỏi chính sách đã có người hỏi y hệt: trả luôn, không gọi AI
  const cached = CACHE_INTENTS.has(intent) && layCache(intent, message)
  if (cached) {
    log.tu_cache = true
    return cached
  }

  // Chuẩn bị sản phẩm đưa vào prompt
  let relevantProducts = []
  let priceInfo = null
  let suggestion = false // khách hỏi chung chung: danh sách là hàng bán chạy để gợi ý
  if (intent === 'product_followup') {
    // "sản phẩm này", "cái này": lấy lại món đang được nhắc từ hội thoại
    relevantProducts = await loadContextProducts(history)
    if (!relevantProducts.length) return textOnly(ASK_WHICH_PRODUCT)
  } else if (!['general', 'shop_info', 'order_inquiry'].includes(intent)) {
    ({ products: relevantProducts, priceInfo, suggestion } = await loadRelevantProducts(message, history))
  }

  // Thiếu API key: vẫn trả lời được bằng tìm kiếm cục bộ thay vì báo lỗi 500
  if (!process.env.GROQ_API_KEY) {
    console.error('GROQ_API_KEY is not set!')
    return replyWithoutAI(intent, message, priceInfo, relevantProducts)
  }

  const productList = (suggestion ? '(Khách hỏi chung chung: đây là hàng bán chạy, hãy gợi ý 2-3 món nổi bật rồi hỏi khách làm dự án gì)\n' : '')
    + formatProductList(relevantProducts, intent === 'product_followup' ? 400 : 60)
  const messages = buildMessages(buildSystemPrompt(intent, productList, priceInfo), history, message)
  // Dữ liệu thật đã đưa AI + chữ khách tự gõ: guard dùng để biết mã đơn, số điện thoại nào là có thật.
  // Khách tự gõ mã đơn thì bot nhắc lại mã đó không phải bịa (trước đây bị chặn nhầm).
  const khachGo = [message, ...history.filter((t) => t.role === 'user').map((t) => t.text)].join('\n')
  const ctx = { user, duLieu: `${productList}\n${khachGo}` }

  let result
  try {
    result = CONG_CU_THEO_Y_DINH[intent]
      ? await answerWithAgent(intent, messages, ctx, log)
      : await answerWithProducts(intent, messages, relevantProducts, priceInfo, log)
  } catch (err) {
    console.warn('Groq AI error, falling back to local search:', err.message)
    log.loi = err.message
    return replyWithoutAI(intent, message, priceInfo, relevantProducts)
  }

  // Soát câu trả lời trước khi tới tay khách (mục 8)
  const { reply, canhBao } = soatCauTraLoi(result.reply, ctx)
  log.canh_bao.push(...canhBao)
  result = { ...result, reply }
  if (CACHE_INTENTS.has(intent) && !canhBao.length) luuCache(intent, message, result)
  return result
}

// ─── Hàm chat chính: trả lời + ghi nhật ký từng lượt ─────────────
// user: khách đang đăng nhập (lấy từ token), null nếu chưa đăng nhập
// ip: để giới hạn lượt chat của khách chưa đăng nhập
export async function chat({ message, history = [], user = null, ip = null }) {
  if (typeof message !== 'string' || !message.trim()) throw new AppError('Thiếu nội dung tin nhắn', 400)
  if (message.length > MAX_MESSAGE_LENGTH) throw new AppError(`Tin nhắn dài quá, bạn rút gọn dưới ${MAX_MESSAGE_LENGTH} ký tự nhé.`, 400)
  await kiemTraHanMuc({ user, ip }) // chống spam làm hết token (quota.js)
  // Lịch sử do trình duyệt gửi lên: chỉ giữ vài lượt gần nhất, mỗi lượt cắt ngắn
  history = (Array.isArray(history) ? history : []).slice(-MAX_HISTORY_TURNS)
    .map((t) => ({ role: t?.role, text: String(t?.text || '').slice(0, MAX_MESSAGE_LENGTH) }))

  const start = Date.now()
  const log = { nguoi_dung_id: user?._id || null, ip, cau_hoi: message, canh_bao: [] }
  // Câu lệnh lạ trong tin nhắn của khách: vẫn trả lời (prompt đã dặn bỏ qua) nhưng đánh dấu để admin xem
  if (coCauLenhLa(message)) log.canh_bao.push('cau_lenh_la')

  try {
    const result = await answer(message, history, user, log)
    log.tra_loi = result.reply
    return result
  } catch (err) {
    log.loi = err.message
    throw err
  } finally {
    log.thoi_gian_ms = Date.now() - start
    await ghiNhatKy(log)
  }
}
