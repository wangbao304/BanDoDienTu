// Lưu sẵn phần lặp lại để đỡ tốn tiền (mục 9), có 2 tầng:
//   1. Groq tự cache PHẦN ĐẦU prompt giống nhau (giảm 50% giá token vào, model gpt-oss).
//      Vì vậy prompt luôn đặt phần cố định (chỉ dẫn chung, thông tin shop) lên ĐẦU,
//      phần thay đổi (danh sách sản phẩm, câu hỏi) xuống CUỐI. Xem prompts.js.
//   2. Cache câu trả lời ở đây: câu hỏi chính sách giống hệt nhau thì trả luôn, không gọi AI.
//      Chỉ cache câu không dính dữ liệu riêng của khách (không cache đơn hàng).
import { normalizeText } from './text.js'

const TTL_MS = 10 * 60 * 1000 // 10 phút: đổi chính sách thì tối đa 10 phút sau là cập nhật
const MAX_ITEMS = 200
const store = new Map() // Map giữ thứ tự thêm vào → xóa phần tử cũ nhất khi đầy

const khoa = (intent, message) => `${intent}:${normalizeText(message).replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()}`

export function layCache(intent, message) {
  const item = store.get(khoa(intent, message))
  if (!item) return null
  if (Date.now() > item.hetHan) {
    store.delete(khoa(intent, message))
    return null
  }
  return item.value
}

export function luuCache(intent, message, value) {
  if (store.size >= MAX_ITEMS) store.delete(store.keys().next().value)
  store.set(khoa(intent, message), { value, hetHan: Date.now() + TTL_MS })
}

export const xoaCache = () => store.clear()
