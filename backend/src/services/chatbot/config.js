import { DEFAULT_MODEL } from '../../utils/groqClient.js'

// Các ngưỡng cấu hình của chatbot
export const MAX_HISTORY_TURNS = 6        // Số lượt hội thoại giữ lại
export const MAX_PRODUCTS_IN_PROMPT = 80  // Tối đa SP đưa vào prompt AI
export const MAX_PRODUCTS_RETURNED = 4    // Tối đa SP hiển thị cho khách
export const PRICE_TOLERANCE_RATIO = 0.25 // ±25% khi lọc giá chính xác
export const PRICE_TOLERANCE_FIXED = 50000 // ±50,000đ cố định khi lọc giá
export const MAX_TOOL_ROUNDS = 3          // Agent gọi công cụ tối đa 3 vòng mỗi tin nhắn

// ─── Chia việc cho model (mục 10) ────────────────────────────────
// Việc dễ (phân loại câu, hỏi chính sách, tìm hàng, tán gẫu) → model nhỏ, rẻ bằng nửa.
// Việc khó (lỗi kỹ thuật, đơn hàng, hoàn tiền) → model lớn.
// Đổi model qua biến môi trường, không cần sửa code.
export const modelNho = () => process.env.GROQ_MODEL_NHO || 'openai/gpt-oss-20b'
export const modelLon = () => process.env.GROQ_MODEL || DEFAULT_MODEL

const VIEC_KHO = new Set(['technical', 'product_followup', 'order_inquiry'])
export const chonModel = (intent) => (VIEC_KHO.has(intent) ? modelLon() : modelNho())
