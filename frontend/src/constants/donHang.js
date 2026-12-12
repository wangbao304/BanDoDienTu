import { Clock, Truck, CheckCircle, XCircle } from 'lucide-react'

// Trạng thái đơn hàng: nhãn, màu nền, màu chữ, màu chấm, icon
export const TRANG_THAI_DON = {
  cho_thanh_toan: { label: 'Chờ thanh toán', bg: '#fdf4ff', color: '#9333ea', dot: '#a855f7', icon: Clock },
  cho_xac_nhan: { label: 'Chờ xác nhận', bg: '#fff7ed', color: '#ea580c', dot: '#f97316', icon: Clock },
  dang_giao: { label: 'Đang giao', bg: '#eff4ff', color: '#2563eb', dot: '#3b82f6', icon: Truck },
  da_giao: { label: 'Đã giao', bg: '#f0fdf4', color: '#16a34a', dot: '#22c55e', icon: CheckCircle },
  huy: { label: 'Đã hủy', bg: '#fef2f2', color: '#dc2626', dot: '#ef4444', icon: XCircle },
}

// Bước tiếp theo khi xử lý đơn: chờ xác nhận → đang giao → đã giao
export const NEXT_STATUS = {
  cho_xac_nhan: 'dang_giao',
  dang_giao: 'da_giao',
}

// Phương thức thanh toán
export const PTTT_CFG = {
  cod: { label: 'COD', bg: '#f0fdf4', color: '#16a34a' },
  bank_transfer: { label: 'Chuyển khoản', bg: '#eff4ff', color: '#2563eb' },
  momo: { label: 'MoMo', bg: '#fdf2f8', color: '#ae2070' },
}

// Địa chỉ giao được lưu dạng "Tên | SĐT | Địa chỉ"
export function parseAddr(str = '') {
  const parts = str.split(' | ')
  return { ten: parts[0] || '', sdt: parts[1] || '', dia_chi: parts[2] || str }
}
