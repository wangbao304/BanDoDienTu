import { AppError } from './appError.js'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const DEFAULT_MODEL = 'llama-3.3-70b-versatile'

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

  const body = {
    model: DEFAULT_MODEL,
    messages,
    temperature,
    max_tokens,
  }
  if (json) body.response_format = { type: 'json_object' }

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}))
    throw new AppError(errData?.error?.message || fallbackMessage, 500)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || ''
}
