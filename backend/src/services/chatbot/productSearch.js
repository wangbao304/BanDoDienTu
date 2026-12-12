import SanPham from '../../models/SanPham.js'
import { MAX_PRODUCTS_IN_PROMPT, MAX_PRODUCTS_RETURNED } from './config.js'
import { pick, normalizeText, extractKeywords, hasProductTerm } from './text.js'
import { extractPriceInfo, buildPriceFilter } from './price.js'
import { replyOffTopic } from './replies.js'

// Trường trả về cho thẻ sản phẩm trong khung chat
export const CARD_FIELDS = '_id ten_san_pham ma_san_pham gia_ban gia_goc hinh_anh so_luong_ton danh_muc_id'
// Thêm mô tả để AI có thông tin tư vấn
const PROMPT_FIELDS = `${CARD_FIELDS} mo_ta`

// Chỉ lấy hàng đang bán và còn tồn kho
export const IN_STOCK = { trang_thai: true, so_luong_ton: { $gt: 0 } }

// Truy vấn sản phẩm kèm tên danh mục
export const findProducts = (filter, fields = CARD_FIELDS) =>
  SanPham.find(filter).populate('danh_muc_id', 'ten_danh_muc').select(fields)

// Bỏ các từ chỉ là giá tiền ("100k", "vnd") khỏi danh sách từ khóa tìm hàng
const withoutPriceWords = (keywords) =>
  keywords.filter((word) => !/^\d+k?$/i.test(word) && !['k', 'vnd'].includes(word))

// Chỉ giữ sản phẩm thực sự khớp với từ khóa khách nói (ít nhất một nửa số từ khóa),
// tránh trả về sản phẩm chỉ vì trùng một từ vu vơ trong mô tả
export function rankByRelevance(products, keywords) {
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

/**
 * Tìm sản phẩm theo từ khóa: thử text index của MongoDB trước, không ra thì dùng regex.
 * refine: hàm lọc lại kết quả mỗi bước (ví dụ rankByRelevance); bước nào còn kết quả thì dừng.
 */
async function searchByKeywords(keywords, {
  filter = {},
  fields = CARD_FIELDS,
  limit,
  regexCount = 5,
  regexFields = ['ten_san_pham', 'ma_san_pham', 'mo_ta'],
  refine = (list) => list,
}) {
  try {
    const found = refine(
      await findProducts({ ...filter, $text: { $search: keywords.join(' ') } }, fields)
        .sort({ score: { $meta: 'textScore' } })
        .limit(limit),
    )
    if (found.length > 0) return found
  } catch (_) { /* text index có thể chưa được tạo */ }

  const patterns = keywords.slice(0, regexCount).map((w) => new RegExp(w, 'i'))
  return refine(
    await findProducts({ ...filter, $or: regexFields.map((f) => ({ [f]: { $in: patterns } })) }, fields)
      .limit(limit),
  )
}

// Khách chỉ nêu ngân sách: lấy các món đúng khoảng giá
const findByBudget = (priceInfo, fields, limit) =>
  findProducts({ ...IN_STOCK, ...buildPriceFilter(priceInfo) }, fields)
    .sort({ gia_ban: priceInfo.type === 'max' ? -1 : 1 })
    .limit(limit)

// ─── Sản phẩm đưa vào prompt cho AI ──────────────────────────────
export async function loadRelevantProducts(message, history = []) {
  const allText = [message, ...history.slice(-4).map((h) => h.text || '')].join(' ')
  const priceInfo = extractPriceInfo(allText)
  const keywords = extractKeywords(message)
  const searchTerms = withoutPriceWords(keywords)

  if (keywords.length > 0) {
    const found = await searchByKeywords(keywords, {
      filter: { ...IN_STOCK, ...buildPriceFilter(priceInfo) },
      fields: PROMPT_FIELDS,
      limit: MAX_PRODUCTS_IN_PROMPT,
      refine: (list) => rankByRelevance(list, searchTerms),
    })
    if (found.length > 0) return { products: found.slice(0, 12), priceInfo }
  }

  if (priceInfo && searchTerms.length === 0) {
    return { products: await findByBudget(priceInfo, PROMPT_FIELDS, 12), priceInfo }
  }

  // Truy vấn quá chung/không khớp thì không đưa toàn bộ kho vào prompt.
  return { products: [], priceInfo }
}

// ─── Tìm lại sản phẩm đang được nhắc tới trong hội thoại ─────────
// Dùng khi khách nói "sản phẩm này", "cái này", "nó"...
export async function loadContextProducts(history = []) {
  const recent = history.slice(-4)

  // 1. Nếu frontend gửi kèm products trong history thì dùng luôn (chính xác nhất)
  const lastWithProducts = [...recent].reverse().find((turn) =>
    Array.isArray(turn.products) && turn.products.some((p) => p?.ma_san_pham))
  if (lastWithProducts) {
    const codes = [...new Set(lastWithProducts.products.map((p) => p?.ma_san_pham).filter(Boolean))]
    return findProducts({ ma_san_pham: { $in: codes.slice(0, 3) }, trang_thai: true }, PROMPT_FIELDS)
  }

  // 2. Không có thì đoán theo tên/mã sản phẩm được nhắc trong 2 lượt gần nhất
  const text = recent.slice(-2).map((turn) => turn.text || '').join(' ')
  const keywords = [...new Set(extractKeywords(text))].slice(0, 8)
  if (!keywords.length) return []

  return searchByKeywords(keywords, {
    filter: { trang_thai: true },
    fields: PROMPT_FIELDS,
    limit: 2,
    regexFields: ['ten_san_pham', 'ma_san_pham'],
  })
}

// ─── Tìm hàng không cần AI (thiếu key hoặc Groq lỗi) ─────────────
export async function searchProductsFallback(message, priceInfo) {
  priceInfo ??= extractPriceInfo(message)
  const keywords = extractKeywords(message)
  const searchTerms = withoutPriceWords(keywords)

  let matched = []
  if (keywords.length > 0) {
    matched = await searchByKeywords(keywords, {
      filter: { ...IN_STOCK, ...buildPriceFilter(priceInfo) },
      limit: 8,
      regexCount: 4,
      refine: (list) => rankByRelevance(list, searchTerms),
    })
  }

  // Chỉ dùng ngân sách để tìm hàng khi khách không nêu tên/category cụ thể.
  if (matched.length === 0 && priceInfo && searchTerms.length === 0) {
    matched = await findByBudget(priceInfo, CARD_FIELDS, MAX_PRODUCTS_RETURNED)
  }

  // Sắp xếp gần target nhất nếu giá chính xác
  if (priceInfo?.type === 'exact') {
    matched.sort((a, b) => Math.abs(a.gia_ban - priceInfo.value) - Math.abs(b.gia_ban - priceInfo.value))
  }

  // Không khớp món nào, không nói giá, cũng không nhắc tới linh kiện: đây là câu ngoài lề
  if (matched.length === 0 && !priceInfo && !hasProductTerm(message)) {
    return { reply: replyOffTopic(message), products: [] }
  }

  // Nêu tên sản phẩm trong câu trả lời để lượt sau khách hỏi "sản phẩm này..." thì bot biết đang nói món nào
  const topNames = matched.slice(0, 2).map((p) => `${p.ten_san_pham} (${p.ma_san_pham})`).join(' và ')
  const reply = matched.length > 0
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
