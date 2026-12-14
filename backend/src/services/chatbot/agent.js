// Vòng lặp agent: hỏi AI → AI muốn gọi công cụ thì chạy công cụ, đưa kết quả lại → AI trả lời.
// Tối đa MAX_TOOL_ROUNDS vòng; vòng cuối không đưa công cụ để AI buộc phải trả lời.
import { callGroq } from '../../utils/groqClient.js'
import { MAX_TOOL_ROUNDS } from './config.js'
import { TOOLS, chayCongCu } from './tools.js'

/**
 * ctx = { user, duLieu }: user lấy từ token; duLieu gom chữ kết quả công cụ để guard soát câu trả lời.
 * Trả về { reply, model, congCu, token } để ghi nhật ký.
 */
export async function runAgent({ messages, model, toolNames, ctx }) {
  const tools = toolNames.map((ten) => TOOLS[ten].dinhNghia)
  const ketQua = { reply: '', model, congCu: [], token: { vao: 0, ra: 0, cache: 0 } }

  for (let vong = 0; vong <= MAX_TOOL_ROUNDS; vong++) {
    const res = await callGroq({
      messages, model, temperature: 0.4, max_tokens: 700,
      tools: vong < MAX_TOOL_ROUNDS ? tools : undefined,
    })
    ketQua.model = res.model
    for (const k of ['vao', 'ra', 'cache']) ketQua.token[k] += res.usage[k]
    if (!res.toolCalls.length) return { ...ketQua, reply: res.content }

    messages.push({ role: 'assistant', content: res.content || null, tool_calls: res.toolCalls })
    for (const call of res.toolCalls) {
      const text = JSON.stringify(await chayCongCu(call, ctx, toolNames))
      ctx.duLieu += text
      ketQua.congCu.push({ ten: call.function?.name, tham_so: safeJSON(call.function?.arguments), ket_qua: text.slice(0, 500) })
      messages.push({ role: 'tool', tool_call_id: call.id, content: text })
    }
  }
  return ketQua
}

const safeJSON = (s) => { try { return JSON.parse(s || '{}') } catch { return { raw: String(s).slice(0, 200) } } }
