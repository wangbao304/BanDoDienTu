import { AppError } from './appError.js'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
// llama-3.3-70b-versatile bị Groq ngừng từ 16/08/2026; Groq gợi ý thay bằng openai/gpt-oss-120b.
// Đổi model không cần sửa code: đặt biến môi trường GROQ_MODEL.
const DEFAULT_MODEL = 'openai/gpt-oss-120b'
// Model "suy nghĩ trước khi trả lời" (gpt-oss) tốn thêm token cho phần suy nghĩ
const REASONING_TOKENS = 1024

export async function chatWithGroq({
  messages,
  temperature = 0.6,
  max_tokens = 1024,
  json = false,
  fallbackMessage = 'Lỗi kết nối Groq API',
}) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    throw new AppError('API key chưa được cấu hình', 500)
  }

  const model = process.env.GROQ_MODEL || DEFAULT_MODEL
  const isReasoning = model.includes('gpt-oss')
  const body = {
    model,
    messages,
    temperature,
    max_tokens: isReasoning ? max_tokens + REASONING_TOKENS : max_tokens,
  }
  if (isReasoning) Object.assign(body, { reasoning_effort: 'low', include_reasoning: false })
  if (json) body.response_format = { type: 'json_object' }

  const send = (payload) => fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  })

  let response = await send(body)
  // Model không nhận tham số phụ (JSON mode, reasoning...): thử lại với tham số tối thiểu
  // (code gọi vẫn tự parse JSON trong chữ trả về)
  if (response.status === 400 && (json || isReasoning)) {
    response = await send({ model, messages, temperature, max_tokens: body.max_tokens })
  }

  // Model đặt trong GROQ_MODEL không tồn tại / không được dùng: quay về model mặc định
  if (response.status === 404 && model !== DEFAULT_MODEL) {
    console.warn(`Groq: model ${model} không dùng được, chuyển về ${DEFAULT_MODEL}`)
    response = await send({ model: DEFAULT_MODEL, messages, temperature, max_tokens: max_tokens + REASONING_TOKENS,
      reasoning_effort: 'low', include_reasoning: false })
  }

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}))
    throw new AppError(errData?.error?.message || fallbackMessage, 500)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || ''
}
