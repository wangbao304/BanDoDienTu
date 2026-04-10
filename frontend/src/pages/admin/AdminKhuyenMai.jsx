import { useEffect, useState, useCallback } from 'react'
import {
 Search, Plus, Edit2, Trash2, Tag, RefreshCw,
 ChevronLeft, ChevronRight, X, Check, AlertTriangle,
 Percent, DollarSign, Calendar, Clock, Copy, CheckCheck,
 Gift, TrendingUp, XCircle
} from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import { khuyenMaiAPI } from '../../services/api'

/* ─── Dữ liệu mẫu ─── */
const MOCK_KM = [
 { _id: 'k1', ten_khuyen_mai: 'Chào hè 2025', ma_khuyen_mai: 'CHAOHÈ25', loai_giam: 'phan_tram', gia_tri_giam: 20, gia_tri_toi_thieu: 500000, ngay_bat_dau: '2025-06-01', ngay_ket_thuc: '2025-06-30', trang_thai: true, createdAt: '2025-05-20' },
 { _id: 'k2', ten_khuyen_mai: 'Giảm 50k cho đơn đầu tiên', ma_khuyen_mai: 'FIRST50K', loai_giam: 'so_tien_co_dinh', gia_tri_giam: 50000, gia_tri_toi_thieu: 300000, ngay_bat_dau: '2025-01-01', ngay_ket_thuc: '2025-12-31', trang_thai: true, createdAt: '2025-01-01' },
 { _id: 'k3', ten_khuyen_mai: 'Black Friday', ma_khuyen_mai: 'BLACKFRI', loai_giam: 'phan_tram', gia_tri_giam: 30, gia_tri_toi_thieu: 1000000, ngay_bat_dau: '2025-11-28', ngay_ket_thuc: '2025-11-30', trang_thai: true, createdAt: '2025-10-01' },
 { _id: 'k4', ten_khuyen_mai: 'Khách VIP giảm 15%', ma_khuyen_mai: 'VIP15', loai_giam: 'phan_tram', gia_tri_giam: 15, gia_tri_toi_thieu: 2000000, ngay_bat_dau: '2025-01-01', ngay_ket_thuc: '2025-12-31', trang_thai: true, createdAt: '2025-01-01' },
 { _id: 'k5', ten_khuyen_mai: 'Tết Nguyên Đán 2025', ma_khuyen_mai: 'TET2025', loai_giam: 'phan_tram', gia_tri_giam: 10, gia_tri_toi_thieu: 0, ngay_bat_dau: '2025-01-25', ngay_ket_thuc: '2025-02-05', trang_thai: false, createdAt: '2025-01-10' },
 { _id: 'k6', ten_khuyen_mai: 'Giảm 100k cuối tuần', ma_khuyen_mai: 'WEEKEND100', loai_giam: 'so_tien_co_dinh', gia_tri_giam: 100000, gia_tri_toi_thieu: 800000, ngay_bat_dau: '2025-03-01', ngay_ket_thuc: '2025-03-31', trang_thai: false, createdAt: '2025-02-25' },
 { _id: 'k7', ten_khuyen_mai: 'Flash Sale 12/12', ma_khuyen_mai: 'FLASH1212', loai_giam: 'phan_tram', gia_tri_giam: 50, gia_tri_toi_thieu: 1500000, ngay_bat_dau: '2025-12-12', ngay_ket_thuc: '2025-12-12', trang_thai: true, createdAt: '2025-11-01' },
 { _id: 'k8', ten_khuyen_mai: 'Khai trương chi nhánh HN', ma_khuyen_mai: 'HANOI25', loai_giam: 'so_tien_co_dinh', gia_tri_giam: 200000, gia_tri_toi_thieu: 1000000, ngay_bat_dau: '2025-04-01', ngay_ket_thuc: '2025-04-30', trang_thai: true, createdAt: '2025-03-15' },
]

/* ─── Helpers ─── */
function formatVND(n) {
 return new Intl.NumberFormat('vi-VN').format(n) + 'đ'
}

function formatDate(str) {
 if (!str) return '—'
 return new Date(str).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function toInputDate(str) {
 if (!str) return ''
 return new Date(str).toISOString().split('T')[0]
}

function getStatus(item) {
 const now = new Date()
 const start = new Date(item.ngay_bat_dau)
 const end = new Date(item.ngay_ket_thuc)
 if (!item.trang_thai) return 'paused'
 if (now < start) return 'upcoming'
 if (now > end) return 'expired'
 return 'active'
}

const STATUS_CFG = {
 active: { label: 'Đang chạy', bg: '#f0fdf4', color: '#16a34a', dot: '#22c55e' },
 upcoming: { label: 'Sắp diễn ra', bg: '#eff4ff', color: '#2563eb', dot: '#3b82f6' },
 expired: { label: 'Hết hạn', bg: '#f3f4f6', color: '#6b7280', dot: '#9ca3af' },
 paused: { label: 'Tạm dừng', bg: '#fff7ed', color: '#ea580c', dot: '#f97316' },
}

/* ─── Badge trạng thái ─── */
function StatusBadge({ item }) {
 const st = getStatus(item)
 const cfg = STATUS_CFG[st]
 return (
 <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium"
 style={{ background: cfg.bg, color: cfg.color }}>
 <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
 {cfg.label}
 </span>
 )
}

/* ─── Copy mã ─── */
function CopyCode({ code }) {
 const [copied, setCopied] = useState(false)
 const handle = (e) => {
 e.stopPropagation()
 navigator.clipboard.writeText(code)
 setCopied(true)
 setTimeout(() => setCopied(false), 1800)
 }
 return (
 <button onClick={handle}
 className="group flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-xs font-semibold
 transition-all duration-150 hover:scale-105 active:scale-95"
 style={{ background: '#f8faff', borderColor: '#dbeafe', color: '#2563eb' }}
 title="Nhấn để copy">
 <Tag size={10} />
 {code}
 <span className="transition-all duration-150">
 {copied ? <CheckCheck size={11} className="text-green-500" /> : <Copy size={11} className="opacity-0 group-hover:opacity-100" />}
 </span>
 </button>
 )
}

/* ─── Skeleton ─── */
function SkeletonRow() {
 return (
 <tr>{[140, 100, 90, 100, 140, 80, 70].map((w, i) => (
 <td key={i} className="px-4 py-3">
 <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: w }} />
 </td>
 ))}</tr>
 )
}

/* ─── Toast ─── */
function Toast({ msg, type, onClose }) {
 useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t) }, [onClose])
 return (
 <div className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl
 animate-slide-in-right text-white text-sm
 ${type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
 {type === 'success' ? <Check size={16} /> : <AlertTriangle size={16} />}
 {msg}
 <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={14} /></button>
 </div>
 )
}

/* ─── Modal thêm / sửa ─── */
const FORM_DEFAULT = {
 ten_khuyen_mai: '', ma_khuyen_mai: '', loai_giam: 'phan_tram',
 gia_tri_giam: '', gia_tri_toi_thieu: '', ngay_bat_dau: '', ngay_ket_thuc: '',
 trang_thai: true,
}

function KhuyenMaiModal({ open, onClose, editItem, onSaved }) {
 const [form, setForm] = useState(FORM_DEFAULT)
 const [saving, setSaving] = useState(false)
 const [errors, setErrors] = useState({})

 useEffect(() => {
 if (editItem) {
 setForm({
 ten_khuyen_mai: editItem.ten_khuyen_mai || '',
 ma_khuyen_mai: editItem.ma_khuyen_mai || '',
 loai_giam: editItem.loai_giam || 'phan_tram',
 gia_tri_giam: editItem.gia_tri_giam ?? '',
 gia_tri_toi_thieu: editItem.gia_tri_toi_thieu ?? '',
 ngay_bat_dau: toInputDate(editItem.ngay_bat_dau),
 ngay_ket_thuc: toInputDate(editItem.ngay_ket_thuc),
 trang_thai: editItem.trang_thai ?? true,
 })
 } else {
 setForm(FORM_DEFAULT)
 }
 setErrors({})
 }, [editItem, open])

 const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

 const validate = () => {
 const e = {}
 if (!form.ten_khuyen_mai.trim()) e.ten_khuyen_mai = 'Nhập tên khuyến mãi'
 if (!form.ma_khuyen_mai.trim()) e.ma_khuyen_mai = 'Nhập mã khuyến mãi'
 if (!form.gia_tri_giam || Number(form.gia_tri_giam) <= 0) e.gia_tri_giam = 'Giá trị giảm phải > 0'
 if (form.loai_giam === 'phan_tram' && Number(form.gia_tri_giam) > 100) e.gia_tri_giam = 'Phần trăm không được > 100'
 if (!form.ngay_bat_dau) e.ngay_bat_dau = 'Chọn ngày bắt đầu'
 if (!form.ngay_ket_thuc) e.ngay_ket_thuc = 'Chọn ngày kết thúc'
 if (form.ngay_bat_dau && form.ngay_ket_thuc && form.ngay_ket_thuc < form.ngay_bat_dau)
 e.ngay_ket_thuc = 'Ngày kết thúc phải sau ngày bắt đầu'
 return e
 }

 const handleSubmit = async () => {
 const e = validate()
 if (Object.keys(e).length) { setErrors(e); return }
 setSaving(true)
 try {
 const payload = {
 ...form,
 ma_khuyen_mai: form.ma_khuyen_mai.toUpperCase().trim(),
 gia_tri_giam: Number(form.gia_tri_giam),
 gia_tri_toi_thieu: Number(form.gia_tri_toi_thieu) || 0,
 }
 if (editItem) await khuyenMaiAPI.update(editItem._id, payload)
 else await khuyenMaiAPI.create(payload)
 onSaved(editItem ? 'Cập nhật thành công!' : 'Thêm khuyến mãi thành công!')
 onClose()
 } catch (err) {
 setErrors({ api: err.response?.data?.message || 'Đã có lỗi xảy ra' })
 } finally {
 setSaving(false)
 }
 }

 if (!open) return null

 const Field = ({ label, name, type = 'text', placeholder, required, half }) => (
 <div className={half ? '' : 'col-span-2'}>
 <label className="block text-xs font-medium text-gray-700 mb-1.5">{label}{required && ' *'}</label>
 <input type={type} value={form[name]} onChange={e => set(name, e.target.value)} placeholder={placeholder}
 className={`w-full border rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200
 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white
 ${errors[name] ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
 {errors[name] && <p className="text-[11px] text-red-500 mt-1">{errors[name]}</p>}
 </div>
 )

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
 <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
 <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-xl animate-scale-in max-h-[90vh] flex flex-col">

 {/* Header */}
 <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
 <div className="flex items-center gap-3">
 <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
 <Gift size={18} color="#2563eb" />
 </div>
 <div>
 <h2 className="text-base font-semibold text-gray-900">
 {editItem ? 'Chỉnh sửa khuyến mãi' : 'Thêm khuyến mãi mới'}
 </h2>
 <p className="text-xs text-gray-400 mt-0.5">
 {editItem ? `Mã: ${editItem.ma_khuyen_mai}` : 'Điền thông tin bên dưới'}
 </p>
 </div>
 </div>
 <button onClick={onClose}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all">
 <X size={16} />
 </button>
 </div>

 {/* Body */}
 <div className="overflow-y-auto flex-1 px-6 py-5">
 {errors.api && (
 <div className="mb-4 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
 <AlertTriangle size={15} /> {errors.api}
 </div>
 )}

 <div className="grid grid-cols-2 gap-4">
 <Field label="Tên khuyến mãi" name="ten_khuyen_mai" placeholder="VD: Chào hè 2025" required />

 {/* Mã khuyến mãi */}
 <div>
 <label className="block text-xs font-medium text-gray-700 mb-1.5">Mã khuyến mãi *</label>
 <input value={form.ma_khuyen_mai}
 onChange={e => set('ma_khuyen_mai', e.target.value.toUpperCase().replace(/\s/g, ''))}
 placeholder="VD: SALE20"
 className={`w-full border rounded-lg px-3 py-2 text-sm font-mono font-semibold outline-none transition-all duration-200
 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white uppercase
 ${errors.ma_khuyen_mai ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
 {errors.ma_khuyen_mai && <p className="text-[11px] text-red-500 mt-1">{errors.ma_khuyen_mai}</p>}
 </div>

 {/* Loại giảm */}
 <div className="col-span-2">
 <label className="block text-xs font-medium text-gray-700 mb-2">Loại giảm giá *</label>
 <div className="grid grid-cols-2 gap-3">
 {[
 { val: 'phan_tram', label: 'Phần trăm (%)', icon: Percent, desc: 'Giảm theo % đơn hàng' },
 { val: 'so_tien_co_dinh', label: 'Số tiền cố định', icon: DollarSign, desc: 'Giảm số tiền cụ thể' },
 ].map(o => {
 const Icon = o.icon
 const active = form.loai_giam === o.val
 return (
 <button key={o.val} type="button" onClick={() => set('loai_giam', o.val)}
 className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all duration-150
 ${active ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
 <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
 ${active ? 'bg-blue-600' : 'bg-gray-100'}`}>
 <Icon size={15} color={active ? '#fff' : '#6b7280'} />
 </div>
 <div>
 <p className={`text-xs font-semibold ${active ? 'text-blue-700' : 'text-gray-700'}`}>{o.label}</p>
 <p className="text-[11px] text-gray-400">{o.desc}</p>
 </div>
 </button>
 )
 })}
 </div>
 </div>

 {/* Giá trị giảm */}
 <div>
 <label className="block text-xs font-medium text-gray-700 mb-1.5">
 Giá trị giảm {form.loai_giam === 'phan_tram' ? '(%)' : '(VNĐ)'} *
 </label>
 <div className="relative">
 <input type="number" value={form.gia_tri_giam} onChange={e => set('gia_tri_giam', e.target.value)}
 placeholder={form.loai_giam === 'phan_tram' ? 'VD: 20' : 'VD: 50000'}
 className={`w-full border rounded-lg pl-3 pr-10 py-2 text-sm outline-none transition-all duration-200
 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white
 ${errors.gia_tri_giam ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
 <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-medium">
 {form.loai_giam === 'phan_tram' ? '%' : 'đ'}
 </span>
 </div>
 {errors.gia_tri_giam && <p className="text-[11px] text-red-500 mt-1">{errors.gia_tri_giam}</p>}
 </div>

 {/* Giá trị tối thiểu */}
 <div>
 <label className="block text-xs font-medium text-gray-700 mb-1.5">Đơn hàng tối thiểu (VNĐ)</label>
 <div className="relative">
 <input type="number" value={form.gia_tri_toi_thieu} onChange={e => set('gia_tri_toi_thieu', e.target.value)}
 placeholder="0 = không giới hạn"
 className="w-full border border-gray-200 rounded-lg pl-3 pr-8 py-2 text-sm outline-none transition-all duration-200
 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white" />
 <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">đ</span>
 </div>
 </div>

 {/* Ngày */}
 <div>
 <label className="block text-xs font-medium text-gray-700 mb-1.5">Ngày bắt đầu *</label>
 <input type="date" value={form.ngay_bat_dau} onChange={e => set('ngay_bat_dau', e.target.value)}
 className={`w-full border rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200
 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white
 ${errors.ngay_bat_dau ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
 {errors.ngay_bat_dau && <p className="text-[11px] text-red-500 mt-1">{errors.ngay_bat_dau}</p>}
 </div>
 <div>
 <label className="block text-xs font-medium text-gray-700 mb-1.5">Ngày kết thúc *</label>
 <input type="date" value={form.ngay_ket_thuc} onChange={e => set('ngay_ket_thuc', e.target.value)}
 className={`w-full border rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200
 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white
 ${errors.ngay_ket_thuc ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
 {errors.ngay_ket_thuc && <p className="text-[11px] text-red-500 mt-1">{errors.ngay_ket_thuc}</p>}
 </div>

 {/* Trạng thái */}
 <div className="col-span-2">
 <label className="block text-xs font-medium text-gray-700 mb-2">Trạng thái</label>
 <div className="flex gap-3">
 {[{ val: true, label: 'Kích hoạt', clr: 'green' }, { val: false, label: 'Tạm dừng', clr: 'amber' }].map(o => (
 <button key={String(o.val)} type="button" onClick={() => set('trang_thai', o.val)}
 className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-150
 ${form.trang_thai === o.val
 ? o.clr === 'green' ? 'bg-green-50 border-green-400 text-green-700' : 'bg-amber-50 border-amber-400 text-amber-700'
 : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
 <span className={`w-2 h-2 rounded-full ${form.trang_thai === o.val
 ? o.clr === 'green' ? 'bg-green-500' : 'bg-amber-500' : 'bg-gray-300'}`} />
 {o.label}
 </button>
 ))}
 </div>
 </div>
 </div>
 </div>

 {/* Footer */}
 <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
 <button onClick={onClose}
 className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
 Hủy
 </button>
 <button onClick={handleSubmit} disabled={saving}
 className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-medium rounded-lg
 hover:from-blue-700 hover:to-blue-600 hover:shadow-[0_4px_12px_rgba(37,99,235,0.4)]
 hover:scale-[1.02] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200">
 {saving ? <><RefreshCw size={14} className="animate-spin" /> Đang lưu...</> : <><Check size={14} /> {editItem ? 'Cập nhật' : 'Thêm mới'}</>}
 </button>
 </div>
 </div>
 </div>
 )
}

/* ─── Modal xác nhận xóa ─── */
function XoaModal({ open, item, onClose, onConfirm, deleting }) {
 if (!open) return null
 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
 <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
 <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-scale-in p-6 text-center">
 <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
 <Trash2 size={24} className="text-red-500" />
 </div>
 <h3 className="text-base font-semibold text-gray-900 mb-2">Xác nhận xóa</h3>
 <p className="text-sm text-gray-500 mb-1">Bạn có chắc muốn xóa khuyến mãi</p>
 <p className="font-semibold text-gray-800 mb-1">"{item?.ten_khuyen_mai}"?</p>
 <p className="text-xs text-red-500 mb-6">Hành động này không thể hoàn tác.</p>
 <div className="flex gap-3">
 <button onClick={onClose}
 className="flex-1 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-all">
 Hủy
 </button>
 <button onClick={onConfirm} disabled={deleting}
 className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-600 text-white text-sm font-medium rounded-lg
 hover:bg-red-700 disabled:opacity-60 transition-all">
 {deleting ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />} Xóa
 </button>
 </div>
 </div>
 </div>
 )
}

/* ─── Trang chính ─── */
const PAGE_SIZE = 8

export default function AdminKhuyenMai() {
 const [items, setItems] = useState([])
 const [loading, setLoading] = useState(true)
 const [search, setSearch] = useState('')
 const [filterLoai, setFilterLoai] = useState('')
 const [filterTT, setFilterTT] = useState('')
 const [page, setPage] = useState(1)
 const [modalOpen, setModalOpen] = useState(false)
 const [editItem, setEditItem] = useState(null)
 const [xoaItem, setXoaItem] = useState(null)
 const [deleting, setDeleting] = useState(false)
 const [toast, setToast] = useState(null)
 const [hoveredRow, setHoveredRow] = useState(null)

 const showToast = (msg, type = 'success') => setToast({ msg, type })

 const fetchData = useCallback(async () => {
 setLoading(true)
 try {
 const res = await khuyenMaiAPI.getAll()
 setItems(res.data?.length ? res.data : MOCK_KM)
 } catch {
 setItems(MOCK_KM)
 } finally {
 setLoading(false)
 }
 }, [])

 useEffect(() => { fetchData() }, [fetchData])

 /* Lọc */
 const filtered = items.filter(it => {
 const q = search.toLowerCase()
 const matchQ = !q || it.ten_khuyen_mai.toLowerCase().includes(q) || it.ma_khuyen_mai.toLowerCase().includes(q)
 const matchLoai = !filterLoai || it.loai_giam === filterLoai
 const matchTT = !filterTT || getStatus(it) === filterTT
 return matchQ && matchLoai && matchTT
 })

 const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
 const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
 const resetPage = (fn) => { fn(); setPage(1) }

 const openAdd = () => { setEditItem(null); setModalOpen(true) }
 const openEdit = (it) => { setEditItem(it); setModalOpen(true) }

 const handleDelete = async () => {
 setDeleting(true)
 try {
 await khuyenMaiAPI.delete(xoaItem._id)
 showToast('Đã xóa khuyến mãi!')
 setXoaItem(null)
 fetchData()
 } catch {
 setItems(prev => prev.filter(i => i._id !== xoaItem._id))
 showToast('Đã xóa! (dữ liệu mẫu)')
 setXoaItem(null)
 } finally {
 setDeleting(false)
 }
 }

 /* Thống kê */
 const stats = {
 total: items.length,
 active: items.filter(i => getStatus(i) === 'active').length,
 upcoming: items.filter(i => getStatus(i) === 'upcoming').length,
 expired: items.filter(i => getStatus(i) === 'expired' || getStatus(i) === 'paused').length,
 }

 return (
 <div className="admin-layout flex h-screen overflow-hidden text-gray-800 bg-[#f8f9fc] transition-colors duration-200" style={{ fontFamily: "'Inter', sans-serif" }}>
 <AdminSidebar />
 <main className="flex-1 flex flex-col overflow-hidden">
 <AdminTopbar />
 <div className="flex-1 overflow-y-auto px-6 py-[22px]">

 {/* Header */}
 <div className="flex items-center gap-3 mb-5 flex-wrap animate-slide-up">
 <div className="flex-1">
 <h1 className="text-[22px] font-semibold text-gray-900">Quản Lý Khuyến Mãi</h1>
 <p className="text-xs text-gray-400 mt-0.5">{filtered.length} mã khuyến mãi</p>
 </div>
 <button onClick={fetchData}
 className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 transition-all">
 <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Làm mới
 </button>
 <button onClick={openAdd}
 className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-[7px] px-4 py-[7px] text-xs font-medium
 hover:from-blue-700 hover:to-blue-600 hover:shadow-[0_4px_14px_rgba(37,99,235,0.4)] hover:scale-105 active:scale-95 transition-all duration-200">
 <Plus size={14} /> Thêm khuyến mãi
 </button>
 </div>

 {/* Stat cards */}
 <div className="grid grid-cols-4 gap-3.5 mb-5">
 {[
 { label: 'Tổng mã', val: stats.total, icon: <Tag size={15} color="#2563eb" />, bg: '#eff4ff', clr: '#2563eb' },
 { label: 'Đang chạy', val: stats.active, icon: <TrendingUp size={15} color="#16a34a" />, bg: '#f0fdf4', clr: '#16a34a' },
 { label: 'Sắp diễn ra', val: stats.upcoming, icon: <Clock size={15} color="#2563eb" />, bg: '#eff4ff', clr: '#2563eb' },
 { label: 'Hết hạn / Tạm dừng', val: stats.expired, icon: <XCircle size={15} color="#6b7280" />, bg: '#f3f4f6', clr: '#6b7280' },
 ].map((s, i) => (
 <div key={s.label}
 className="admin-card bg-white rounded-[10px] border border-gray-200 p-4 shadow-sm animate-slide-up
 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
 style={{ animationDelay: `${i * 60}ms` }}
 onMouseEnter={e => e.currentTarget.style.boxShadow = `0 8px 24px ${s.clr}22, 0 1px 3px rgba(0,0,0,0.06)`}
 onMouseLeave={e => e.currentTarget.style.boxShadow = ''}>
 <div className="flex justify-between items-start mb-2">
 <span className="text-xs text-gray-500">{s.label}</span>
 <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: s.bg }}>{s.icon}</div>
 </div>
 <div className="text-2xl font-semibold text-gray-900">{s.val}</div>
 </div>
 ))}
 </div>

 {/* Bộ lọc */}
 <div className="admin-card bg-white rounded-[10px] border border-gray-200 p-4 mb-4 shadow-sm animate-slide-up" style={{ animationDelay: '80ms' }}>
 <div className="flex gap-3 flex-wrap">
 <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 h-9 flex-1 min-w-[200px]
 focus-within:border-blue-400 focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] transition-all">
 <Search size={13} color="#9ca3af" />
 <input type="text" value={search} onChange={e => resetPage(() => setSearch(e.target.value))}
 placeholder="Tìm tên hoặc mã khuyến mãi..."
 className="bg-transparent outline-none text-sm text-gray-600 placeholder-gray-400 w-full" />
 {search && <button onClick={() => resetPage(() => setSearch(''))} className="text-gray-400 hover:text-gray-600"><X size={13} /></button>}
 </div>

 <select value={filterLoai} onChange={e => resetPage(() => setFilterLoai(e.target.value))}
 className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-gray-50 outline-none focus:border-blue-400 transition-all cursor-pointer">
 <option value="">Tất cả loại</option>
 <option value="phan_tram">Phần trăm (%)</option>
 <option value="so_tien_co_dinh">Số tiền cố định</option>
 </select>

 <select value={filterTT} onChange={e => resetPage(() => setFilterTT(e.target.value))}
 className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-gray-50 outline-none focus:border-blue-400 transition-all cursor-pointer">
 <option value="">Tất cả trạng thái</option>
 <option value="active">Đang chạy</option>
 <option value="upcoming">Sắp diễn ra</option>
 <option value="expired">Hết hạn</option>
 <option value="paused">Tạm dừng</option>
 </select>

 {(search || filterLoai || filterTT) && (
 <button onClick={() => resetPage(() => { setSearch(''); setFilterLoai(''); setFilterTT('') })}
 className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 border border-red-200 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-all">
 <X size={12} /> Xóa bộ lọc
 </button>
 )}
 </div>
 </div>

 {/* Bảng */}
 <div className="admin-card bg-white rounded-[10px] border border-gray-200 shadow-sm overflow-hidden animate-slide-up" style={{ animationDelay: '120ms' }}>
 <div className="overflow-x-auto">
 <table className="w-full table-fixed border-collapse min-w-[750px]">
 <colgroup>
 <col style={{ width: '26%' }} />
 <col style={{ width: '16%' }} />
 <col style={{ width: '13%' }} />
 <col style={{ width: '13%' }} />
 <col style={{ width: '19%' }} />
 <col style={{ width: '7%' }} />
 <col style={{ width: '6%' }} />
 </colgroup>
 <thead>
 <tr className="bg-gray-50 border-b border-gray-100">
 {['Tên khuyến mãi', 'Mã code', 'Loại giảm', 'Giá trị', 'Thời gian hiệu lực', 'Trạng thái', 'Thao tác'].map(h => (
 <th key={h} className="text-[10px] uppercase tracking-[0.5px] text-gray-400 font-medium px-4 py-3 text-left whitespace-nowrap">
 {h}
 </th>
 ))}
 </tr>
 </thead>
 <tbody>
 {loading
 ? Array(5).fill(0).map((_, i) => <SkeletonRow key={i} />)
 : paginated.length === 0
 ? (
 <tr>
 <td colSpan={7} className="text-center py-16">
 <Gift size={40} className="mx-auto text-gray-200 mb-3" />
 <p className="text-sm text-gray-400 font-medium">Không tìm thấy khuyến mãi nào</p>
 <p className="text-xs text-gray-300 mt-1">Thử thay đổi bộ lọc hoặc thêm mới</p>
 </td>
 </tr>
 )
 : paginated.map((it, i) => (
 <tr key={it._id}
 className="border-b border-gray-100 transition-all duration-150 animate-slide-in-right"
 style={{ background: hoveredRow === it._id ? '#f8faff' : 'transparent', animationDelay: `${i * 40}ms` }}
 onMouseEnter={() => setHoveredRow(it._id)}
 onMouseLeave={() => setHoveredRow(null)}>

 {/* Tên */}
 <td className="px-4 py-3">
 <div className="flex items-center gap-2.5">
 <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0
 transition-transform duration-200"
 style={{ transform: hoveredRow === it._id ? 'scale(1.1) rotate(-4deg)' : 'scale(1)' }}>
 <Gift size={15} color="#2563eb" />
 </div>
 <span className="text-xs font-semibold text-gray-800 max-w-[160px] truncate">{it.ten_khuyen_mai}</span>
 </div>
 </td>

 {/* Mã */}
 <td className="px-4 py-3"><CopyCode code={it.ma_khuyen_mai} /></td>

 {/* Loại */}
 <td className="px-4 py-3">
 <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium
 ${it.loai_giam === 'phan_tram' ? 'bg-purple-50 text-purple-700' : 'bg-amber-50 text-amber-700'}`}>
 {it.loai_giam === 'phan_tram' ? <Percent size={10} /> : <DollarSign size={10} />}
 {it.loai_giam === 'phan_tram' ? 'Phần trăm' : 'Cố định'}
 </span>
 </td>

 {/* Giá trị */}
 <td className="px-4 py-3">
 <p className="text-sm font-bold text-blue-600">
 {it.loai_giam === 'phan_tram' ? `${it.gia_tri_giam}%` : formatVND(it.gia_tri_giam)}
 </p>
 {it.gia_tri_toi_thieu > 0 && (
 <p className="text-[11px] text-gray-400">Từ {formatVND(it.gia_tri_toi_thieu)}</p>
 )}
 </td>

 {/* Thời gian */}
 <td className="px-4 py-3">
 <div className="flex items-center gap-1 text-[11px] text-gray-500 mb-0.5">
 <Calendar size={10} className="text-gray-300 flex-shrink-0" />
 {formatDate(it.ngay_bat_dau)}
 </div>
 <div className="flex items-center gap-1 text-[11px] text-gray-400">
 <Clock size={10} className="text-gray-300 flex-shrink-0" />
 đến {formatDate(it.ngay_ket_thuc)}
 </div>
 </td>

 {/* Trạng thái */}
 <td className="px-4 py-3"><StatusBadge item={it} /></td>

 {/* Thao tác */}
 <td className="px-4 py-3">
 <div className="flex items-center gap-1">
 <button onClick={() => openEdit(it)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-blue-50 hover:text-blue-600 transition-all duration-150 hover:scale-110" title="Chỉnh sửa">
 <Edit2 size={14} />
 </button>
 <button onClick={() => setXoaItem(it)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-red-50 hover:text-red-600 transition-all duration-150 hover:scale-110" title="Xóa">
 <Trash2 size={14} />
 </button>
 </div>
 </td>
 </tr>
 ))
 }
 </tbody>
 </table>
 </div>

 {/* Phân trang */}
 {!loading && filtered.length > 0 && (
 <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50">
 <span className="text-xs text-gray-400">
 Hiển thị {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length} mã
 </span>
 <div className="flex items-center gap-1">
 <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed
 transition-all border border-gray-200 bg-white">
 <ChevronLeft size={14} />
 </button>
 {Array.from({ length: totalPages }, (_, i) => i + 1)
 .filter(n => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
 .reduce((acc, n, i, arr) => { if (i > 0 && n - arr[i-1] > 1) acc.push('...'); acc.push(n); return acc }, [])
 .map((n, i) => n === '...'
 ? <span key={`d${i}`} className="px-1 text-gray-400 text-xs">···</span>
 : <button key={n} onClick={() => setPage(n)}
 className={`w-8 h-8 rounded-lg text-xs font-medium transition-all duration-150
 ${page === n ? 'bg-blue-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
 {n}
 </button>
 )
 }
 <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed
 transition-all border border-gray-200 bg-white">
 <ChevronRight size={14} />
 </button>
 </div>
 </div>
 )}
 </div>

 </div>
 </main>

 <KhuyenMaiModal open={modalOpen} onClose={() => setModalOpen(false)} editItem={editItem}
 onSaved={(msg) => { showToast(msg); fetchData() }} />
 <XoaModal open={!!xoaItem} item={xoaItem} onClose={() => setXoaItem(null)} onConfirm={handleDelete} deleting={deleting} />
 {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
 </div>
 )
}
