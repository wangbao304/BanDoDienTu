import { PRICE_TOLERANCE_RATIO, PRICE_TOLERANCE_FIXED } from './config.js'

// ─── Trích xuất thông tin giá từ tiếng Việt ──────────────────────
export function extractPriceInfo(text) {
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

// ─── Đổi priceInfo thành khoảng giá { min, max } (thiếu đầu nào thì để undefined) ───
// Giá "chính xác" được nới thêm một khoảng sai số cho dễ tìm hàng
export function priceBounds(priceInfo) {
  switch (priceInfo?.type) {
    case 'max': return { max: priceInfo.value }
    case 'min': return { min: priceInfo.value }
    case 'range': return { min: priceInfo.min, max: priceInfo.max }
    case 'exact': {
      const tol = Math.max(priceInfo.value * PRICE_TOLERANCE_RATIO, PRICE_TOLERANCE_FIXED)
      return { min: priceInfo.value - tol, max: priceInfo.value + tol }
    }
    default: return null
  }
}

// MongoDB filter theo khoảng giá, ví dụ { gia_ban: { $gte: 100000, $lte: 300000 } }
export function buildPriceFilter(priceInfo) {
  const b = priceBounds(priceInfo)
  if (!b) return null
  const gia_ban = {}
  if (b.min !== undefined) gia_ban.$gte = b.min
  if (b.max !== undefined) gia_ban.$lte = b.max
  return { gia_ban }
}

// Lọc lại danh sách sản phẩm đã có theo khoảng giá
export function filterByPrice(products, priceInfo) {
  const b = priceBounds(priceInfo)
  if (!b || !products.length) return products
  return products.filter((p) => (b.min === undefined || p.gia_ban >= b.min) && (b.max === undefined || p.gia_ban <= b.max))
}

// Mô tả mức giá bằng lời để đưa vào prompt, ví dụ "dưới 100.000đ"
export function describePrice(priceInfo) {
  const vnd = (n) => `${n.toLocaleString('vi-VN')}đ`
  switch (priceInfo.type) {
    case 'max': return `dưới ${vnd(priceInfo.value)}`
    case 'min': return `trên ${vnd(priceInfo.value)}`
    case 'range': return `từ ${vnd(priceInfo.min)} đến ${vnd(priceInfo.max)}`
    default: return `khoảng ${vnd(priceInfo.value)}`
  }
}
