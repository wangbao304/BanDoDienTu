import { AppError } from './appError.js'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
// llama-3.3-70b-versatile bị Groq ngừng từ 16/08/2026; Groq gợi ý thay bằng openai/gpt-oss-120b.
// Đổi model không cần sửa code: đặt biến môi trường GROQ_MODEL.
export const DEFAULT_MODEL = 'openai/gpt-oss-120b'
// Model "suy nghĩ trước khi trả lời" (gpt-oss) tốn thêm token cho phần suy nghĩ
const REASONING_TOKENS = 1024

/**
 * Gọi Groq (API giống OpenAI). Trả về cả câu trả lời, lệnh gọi công cụ và số token đã dùng.
 * - model: không truyền thì dùng GROQ_MODEL hoặc model mặc định
 * - tools: danh sách công cụ (function calling) cho agent
 */
export async function callGroq({
  messages,
  model = process.env.GROQ_MODEL || DEFAULT_MODEL,
  tools,
  temperature = 0.6,
  max_tokens = 1024,
  json = false,
  fallbackMessage = 'Lỗi kết nối Groq API',
}) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new AppError('API key chưa được cấu hình', 500)

  const isReasoning = model.includes('gpt-oss')
  const body = {
    model,
    messages,
    temperature,
    max_tokens: isReasoning ? max_tokens + REASONING_TOKENS : max_tokens,
  }
  if (tools?.length) body.tools = tools
  if (isReasoning) Object.assign(body, { reasoning_effort: 'low', include_reasoning: false })
  if (json) body.response_format = { type: 'json_object' }

  const send = (payload) => fetch(GROQ_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(payload),
  })

  let response = await send(body)
  // Model không nhận tham số phụ (JSON mode, reasoning...): thử lại với tham số tối thiểu
  // (code gọi vẫn tự parse JSON trong chữ trả về)
  if (response.status === 400 && (json || isReasoning)) {
    response = await send({ model, messages, temperature, max_tokens: body.max_tokens, tools: body.tools })
  }

  // Model đặt trong biến môi trường không tồn tại / không được dùng: quay về model mặc định
  if (response.status === 404 && model !== DEFAULT_MODEL) {
    console.warn(`Groq: model ${model} không dùng được, chuyển về ${DEFAULT_MODEL}`)
    return callGroq({ messages, model: DEFAULT_MODEL, tools, temperature, max_tokens, json, fallbackMessage })
  }

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}))
    throw new AppError(errData?.error?.message || fallbackMessage, 500)
  }

  const data = await response.json()
  const message = data.choices?.[0]?.message || {}
  return {
    content: message.content || '',
    toolCalls: message.tool_calls || [],
    model: data.model || model,
    // cached_tokens: phần prompt Groq lấy từ cache (rẻ hơn 50%)
    usage: {
      vao: data.usage?.prompt_tokens || 0,
      ra: data.usage?.completion_tokens || 0,
      cache: data.usage?.prompt_tokens_details?.cached_tokens || 0,
    },
  }
}

// Bản rút gọn: chỉ lấy chữ trả về
export async function chatWithGroq(options) {
  return (await callGroq(options)).content
}
