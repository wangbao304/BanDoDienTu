import { Clock, CheckCircle2 } from 'lucide-react'

// Loại báo cáo nhân viên gửi quản lý
export const LOAI_OPTS = [
  { value: 'su_co', label: 'Sự cố', color: '#ef4444', bg: '#fef2f2', border: '#fecaca' },
  { value: 'de_xuat', label: 'Đề xuất', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  { value: 'cap_nhat', label: 'Cập nhật', color: '#2563eb', bg: '#eff4ff', border: '#bfdbfe' },
  { value: 'khac', label: 'Khác', color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb' },
]

// Mức độ ưu tiên
export const MUC_DO_OPTS = [
  { value: 'thap', label: 'Thấp', color: '#16a34a', bg: '#f0fdf4' },
  { value: 'trung', label: 'Trung bình', color: '#ca8a04', bg: '#fef9c3' },
  { value: 'cao', label: 'Cao', color: '#ea580c', bg: '#fff7ed' },
  { value: 'khan_cap', label: 'Khẩn cấp', color: '#dc2626', bg: '#fef2f2' },
]

// Trạng thái xử lý của quản lý
export const TRANG_THAI_BAO_CAO = {
  cho_doc: { label: 'Chờ đọc', color: '#ca8a04', bg: '#fef9c3', icon: Clock },
  da_doc: { label: 'Đã đọc', color: '#2563eb', bg: '#eff4ff', icon: CheckCircle2 },
  da_xu_ly: { label: 'Đã xử lý', color: '#16a34a', bg: '#f0fdf4', icon: CheckCircle2 },
}

// Nhãn màu cho loại / mức độ, ví dụ getBadge(LOAI_OPTS, 'su_co')
export function getBadge(opts, value) {
  const c = opts.find((o) => o.value === value)
  if (!c) return null
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium"
      style={{ background: c.bg, color: c.color }}>
      {c.label}
    </span>
  )
}
