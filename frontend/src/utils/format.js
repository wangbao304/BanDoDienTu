// Định dạng hiển thị dùng chung cho toàn bộ giao diện

const vnd = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
const DATE = { day: '2-digit', month: '2-digit', year: 'numeric' }
const TIME = { hour: '2-digit', minute: '2-digit' }

// 150000 → "150.000 ₫"
export const formatVND = (n) => vnd.format(n)

// "2026-12-12T08:00:00Z" → "12/12/2026"
export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN', DATE) : '—')

// "2026-12-12T08:00:00Z" → "15:00 12/12/2026"
export const formatDateTime = (d) => (d ? new Date(d).toLocaleString('vi-VN', { ...DATE, ...TIME }) : '—')
