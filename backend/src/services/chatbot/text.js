// Tiện ích xử lý chữ tiếng Việt: bỏ dấu, so khớp từ khóa, tách từ khóa, parse JSON

// Chọn ngẫu nhiên 1 câu trong danh sách để câu trả lời cứng không bị lặp
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export function normalizeText(text = '') {
  return text
    .toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}

// ─── Nhận diện từ khóa theo ranh giới từ (tránh khớp nhầm chữ nằm trong từ khác) ───
// Dùng trên chuỗi đã normalizeText (chữ thường, không dấu)
export const hasWord = (text, list) =>
  new RegExp(`(?:^|[^a-z0-9])(?:${list.join('|')})(?![a-z0-9])`).test(text)

// Từ khóa cho biết khách đang nói về linh kiện
export const PRODUCT_TERM_LIST = [
  'arduino', 'esp\\d*', 'raspberry', 'rasp', 'stm\\d*', 'sensor', 'cam bien', 'module', 'mach',
  'linh kien', 'relay', 'servo', 'motor', 'dong co', 'led', 'oled', 'lcd', 'pin', 'nguon',
  'dien tro', 'tu dien', 'transistor', 'mosfet', 'jumper', 'breadboard', 'buzzer', 'nut nhan',
  'bien tro', 'lora', 'rfid', 'gps', 'camera', 'pir', 'dht\\d*', 'mpu\\d*', 'l298n?',
  'hc-?sr\\d*', 'ultrasonic', 'sieu am', 'wifi', 'bluetooth',
]
export const hasProductTerm = (text) => hasWord(normalizeText(text), PRODUCT_TERM_LIST)

// Từ khóa "chắc chắn" là linh kiện: đi thẳng tìm sản phẩm, không cần hỏi AI
export const STRONG_PRODUCT_TERMS = [
  'arduino', 'esp\\d*', 'raspberry', 'rasp', 'stm\\d*', 'sensor', 'cam bien', 'module',
  'linh kien', 'relay', 'servo', 'motor', 'oled', 'lcd', 'transistor', 'mosfet', 'jumper',
  'breadboard', 'buzzer', 'dien tro', 'tu dien', 'bien tro', 'lora', 'rfid', 'pir',
  'dht\\d*', 'mpu\\d*', 'l298n?', 'hc-?sr\\d*', 'ultrasonic', 'sieu am',
]
// Từ khóa "mơ hồ": cũng có thể là chuyện đời thường (pin điện thoại, đau tim mạch, nguồn gốc...)
export const WEAK_PRODUCT_TERMS = [
  'mach', 'led', 'pin', 'nguon', 'camera', 'gps', 'wifi', 'bluetooth', 'dong co', 'nut nhan',
]

// ─── Trích xuất từ khóa tìm kiếm ─────────────────────────────────
export function extractKeywords(message) {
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

// ─── Parse JSON an toàn, hỗ trợ markdown code block ─────────────
export function safeParseJSON(raw) {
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
