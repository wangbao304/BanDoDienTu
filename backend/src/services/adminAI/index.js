// Trợ lý AI cho admin: lấy số liệu thật -> ghép prompt -> hỏi Groq
import { AppError } from '../../utils/appError.js'
import { chatWithGroq } from '../../utils/groqClient.js'
import { normalizeText } from '../chatbot/text.js'
import { getShopStats } from './stats.js'
import { buildAdminPrompt } from './prompt.js'

// Admin có đang hỏi sản phẩm đắt/rẻ nhất không (kể cả câu hỏi nối tiếp kiểu "còn rẻ nhất thì sao")
function detectPriceRank(message, history) {
  const q = normalizeText(message)
  const recent = normalizeText(history.slice(-4).map((t) => t.text || '').join(' '))
  const asks = /(?:gia).{0,24}(?:cao|thap|dat|re)|(?:cao nhat|dat nhat|thap nhat|re nhat)/.test(q)
    || (/(?:con|the|vay|loai nao|cai nao)/.test(q) && /(?:gia|san pham|cao nhat|dat nhat|thap nhat|re nhat)/.test(recent))
  if (!asks) return null
  return /(?:cao nhat|dat nhat|gia cao|dat hon)/.test(q) ? 'cao' : 'thap'
}

export async function chat({ message, history = [] }) {
  if (!message) throw new AppError('Thiếu nội dung', 400)
  if (!process.env.GROQ_API_KEY) throw new AppError('API key chưa được cấu hình', 500)

  const stats = await getShopStats()
  const messages = [
    { role: 'system', content: buildAdminPrompt(stats, detectPriceRank(message, history)) },
    ...history.filter((t) => t.role && t.text)
      .map((t) => ({ role: t.role === 'user' ? 'user' : 'assistant', content: t.text })),
    { role: 'user', content: message },
  ]

  try {
    const reply = await chatWithGroq({ messages, temperature: 0.5, max_tokens: 1024, fallbackMessage: 'Lỗi Groq API' })
    return { reply: reply || 'Không thể trả lời lúc này.' }
  } catch (err) {
    return { reply: `⚠️ **Không thể kết nối với Groq AI:** ${err.message}` }
  }
}
