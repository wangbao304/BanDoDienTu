import { useEffect, useState, useCallback } from 'react'
import {
 Search, Eye, RefreshCw, ChevronLeft, ChevronRight,
 X, Check, AlertTriangle, Package, Clock, Truck,
 CheckCircle, XCircle, Filter, Calendar,
 MapPin, Phone, CreditCard, ShoppingBag
} from 'lucide-react'
import NhanVienSidebar from '../../components/admin/NhanVienSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import { donHangAPI } from '../../services/api'

const TRANG_THAI_CFG = {
 cho_thanh_toan: { label: 'Chờ thanh toán', bg: '#fdf4ff', color: '#9333ea', dot: '#a855f7', icon: Clock },
 cho_xac_nhan: { label: 'Chờ xác nhận', bg: '#fff7ed', color: '#ea580c', dot: '#f97316', icon: Clock },
 dang_giao: { label: 'Đang giao', bg: '#eff4ff', color: '#2563eb', dot: '#3b82f6', icon: Truck },
 da_giao: { label: 'Đã giao', bg: '#f0fdf4', color: '#16a34a', dot: '#22c55e', icon: CheckCircle },
 huy: { label: 'Đã hủy', bg: '#fef2f2', color: '#dc2626', dot: '#ef4444', icon: XCircle },
}

const NEXT_STATUS = {
 cho_xac_nhan: 'dang_giao',
 dang_giao: 'da_giao',
}

const PTTT_CFG = {
 cod: { label: 'COD', bg: '#f0fdf4', color: '#16a34a' },
 bank_transfer: { label: 'Chuyển khoản', bg: '#eff4ff', color: '#2563eb' },
 momo: { label: 'MoMo', bg: '#fdf2f8', color: '#ae2070' },
}

function formatVND(n) {
 return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
}
function formatDateTime(str) {
 if (!str) return '—'
 return new Date(str).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
function parseAddr(str = '') {
 const parts = str.split(' | ')
 return { ten: parts[0] || '', sdt: parts[1] || '', dia_chi: parts[2] || str }
}

function TrangThaiBadge({ tt }) {
 const cfg = TRANG_THAI_CFG[tt] || TRANG_THAI_CFG.cho_xac_nhan
 return (
 <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap"
 style={{ background: cfg.bg, color: cfg.color }}>
 <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
 {cfg.label}
 </span>
 )
}

function PTTTBadge({ pttt }) {
 const cfg = PTTT_CFG[pttt] || { label: pttt, bg: '#f3f4f6', color: '#6b7280' }
 return (
 <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium"
 style={{ background: cfg.bg, color: cfg.color }}>
 <CreditCard size={10} />
 {cfg.label}
 </span>
 )
}

function SkeletonRow() {
 return (
 <tr>{[100, 140, 120, 110, 90, 90, 70].map((w, i) => (
 <td key={i} className="px-4 py-3">
 <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: w }} />
 </td>
 ))}</tr>
 )
}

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

function ChiTietModal({ open, item, onClose, onUpdateStatus, updating }) {
 if (!open || !item) return null
 const cfg = TRANG_THAI_CFG[item.trang_thai] || TRANG_THAI_CFG.cho_xac_nhan
 const addr = parseAddr(item.dia_chi_giao)
 const nextTT = NEXT_STATUS[item.trang_thai]
 const nextCfg = nextTT ? TRANG_THAI_CFG[nextTT] : null

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
 <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
 <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-scale-in max-h-[90vh] flex flex-col">
 <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
 <div>
 <h2 className="text-base font-semibold text-gray-900">Chi tiết đơn hàng</h2>
 <p className="text-xs font-mono text-gray-400 mt-0.5">{item.ma_don_hang}</p>
 </div>
 <div className="flex items-center gap-2">
 <TrangThaiBadge tt={item.trang_thai} />
 <button onClick={onClose}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all">
 <X size={16} />
 </button>
 </div>
 </div>

 <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">
 <div className="bg-gray-50 rounded-xl p-4 space-y-2">
 <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Thông tin khách hàng</p>
 <div className="flex items-center gap-2 text-sm text-gray-700">
 <ShoppingBag size={14} className="text-gray-400 flex-shrink-0" />
 <span className="font-medium">{item.nguoi_dung_id?.ho_ten || addr.ten}</span>
 </div>
 {addr.sdt && (
 <div className="flex items-center gap-2 text-sm text-gray-600">
 <Phone size={14} className="text-gray-400 flex-shrink-0" />
 {addr.sdt}
 </div>
 )}
 <div className="flex items-start gap-2 text-sm text-gray-600">
 <MapPin size={14} className="text-gray-400 flex-shrink-0 mt-0.5" />
 {addr.dia_chi}
 </div>
 <div className="flex items-center gap-2 text-sm text-gray-600">
 <Calendar size={14} className="text-gray-400 flex-shrink-0" />
 {formatDateTime(item.createdAt)}
 </div>
 </div>

 <div>
 <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Sản phẩm ({item.chi_tiet?.length || 0})</p>
 <div className="space-y-2">
 {item.chi_tiet?.map((ct, i) => (
 <div key={i} className="flex items-center justify-between py-2.5 px-3 bg-gray-50 rounded-xl">
 <div className="flex items-center gap-3">
 <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
 <Package size={14} color="#4f46e5" />
 </div>
 <div>
 <p className="text-xs font-medium text-gray-800">{ct.san_pham_id?.ten_san_pham || 'Sản phẩm'}</p>
 <p className="text-[11px] text-gray-400">x{ct.so_luong} × {formatVND(ct.don_gia)}</p>
 </div>
 </div>
 <p className="text-xs font-semibold text-gray-900">{formatVND(ct.don_gia * ct.so_luong)}</p>
 </div>
 ))}
 </div>
 </div>

 <div className="border border-gray-100 rounded-xl p-4 space-y-2">
 <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Thanh toán</p>
 <div className="flex justify-between text-sm text-gray-600">
 <span>Tạm tính</span><span>{formatVND(item.tong_tien)}</span>
 </div>
 {item.giam_gia > 0 && (
 <div className="flex justify-between text-sm text-green-600">
 <span>Giảm giá</span><span>-{formatVND(item.giam_gia)}</span>
 </div>
 )}
 <div className="flex justify-between text-sm text-gray-600">
 <span>Phí vận chuyển</span>
 <span>{formatVND(item.tien_thanh_toan - item.tong_tien + item.giam_gia)}</span>
 </div>
 <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100">
 <span>Tổng cộng</span>
 <span className="text-indigo-600">{formatVND(item.tien_thanh_toan)}</span>
 </div>
 <div className="flex items-center gap-2 pt-1">
 <PTTTBadge pttt={item.phuong_thuc_tt} />
 </div>
 </div>

 <div>
 <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Trạng thái</p>
 <div className="flex items-center gap-1">
 {['cho_xac_nhan', 'dang_giao', 'da_giao'].map((s, i, arr) => {
 const c = TRANG_THAI_CFG[s]
 const Ico = c.icon
 const isDone = item.trang_thai === 'da_giao'
 ? true : item.trang_thai === 'dang_giao' ? i <= 1 : i === 0
 const isCurrent = item.trang_thai === s
 return (
 <div key={s} className="flex items-center flex-1">
 <div className="flex flex-col items-center gap-1 flex-1">
 <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all
 ${isCurrent ? 'border-current scale-110' : isDone ? 'border-current' : 'border-gray-200'}`}
 style={isDone || isCurrent ? { borderColor: c.color, background: isDone ? c.bg : 'white' } : {}}>
 <Ico size={14} style={{ color: isDone || isCurrent ? c.color : '#d1d5db' }} />
 </div>
 <span className="text-[10px] text-center leading-tight"
 style={{ color: isDone || isCurrent ? c.color : '#d1d5db' }}>
 {c.label}
 </span>
 </div>
 {i < arr.length - 1 && (
 <div className="h-0.5 flex-1 mb-5 mx-1 rounded"
 style={{ background: (item.trang_thai === 'dang_giao' && i === 0) || item.trang_thai === 'da_giao' ? '#c7d2fe' : '#f0f0f0' }} />
 )}
 </div>
 )
 })}
 </div>
 {item.trang_thai === 'huy' && (
 <div className="mt-2 flex items-center gap-2 text-xs text-red-500 bg-red-50 rounded-lg p-2.5">
 <XCircle size={13} /> Đơn hàng đã bị hủy
 </div>
 )}
 </div>
 </div>

 <div className="flex items-center gap-3 px-6 py-4 border-t border-gray-100">
 <button onClick={onClose}
 className="flex-1 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-all">
 Đóng
 </button>
 {nextCfg && (
 <button onClick={() => onUpdateStatus(item._id, nextTT)} disabled={updating}
 className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg text-white transition-all
 hover:scale-[1.02] active:scale-95 disabled:opacity-60"
 style={{ background: nextCfg.color }}>
 {updating
 ? <><RefreshCw size={13} className="animate-spin" /> Đang cập nhật...</>
 : <><nextCfg.icon size={13} /> Chuyển sang "{nextCfg.label}"</>
 }
 </button>
 )}
 {item.trang_thai === 'cho_xac_nhan' && (
 <button onClick={() => onUpdateStatus(item._id, 'huy')} disabled={updating}
 className="py-2 px-3 text-sm font-medium rounded-lg border-2 border-red-200 text-red-500
 hover:bg-red-50 transition-all disabled:opacity-60">
 Hủy đơn
 </button>
 )}
 </div>
 </div>
 </div>
 )
}

const PAGE_SIZE = 10

export default function NhanVienDonHang() {
 const [orders, setOrders] = useState([])
 const [loading, setLoading] = useState(true)
 const [search, setSearch] = useState('')
 const [filterTT, setFilterTT] = useState('')
 const [filterPTTT, setFilterPTTT] = useState('')
 const [page, setPage] = useState(1)
 const [viewItem, setViewItem] = useState(null)
 const [updating, setUpdating] = useState(false)
 const [toast, setToast] = useState(null)
 const [hoveredRow, setHoveredRow] = useState(null)

 const showToast = (msg, type = 'success') => setToast({ msg, type })

 const fetchData = useCallback(async () => {
 setLoading(true)
 try {
 const res = await donHangAPI.getAll()
 setOrders(res.data || [])
 } catch {
 showToast('Không thể tải đơn hàng', 'error')
 } finally {
 setLoading(false)
 }
 }, [])

 useEffect(() => { fetchData() }, [fetchData])

 const filtered = orders.filter(o => {
 const q = search.toLowerCase()
 const matchQ = !q ||
 o.ma_don_hang?.toLowerCase().includes(q) ||
 (o.nguoi_dung_id?.ho_ten || '').toLowerCase().includes(q) ||
 o.dia_chi_giao?.toLowerCase().includes(q)
 const matchTT = !filterTT || o.trang_thai === filterTT
 const matchPTTT = !filterPTTT || o.phuong_thuc_tt === filterPTTT
 return matchQ && matchTT && matchPTTT
 })

 const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
 const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
 const resetPage = fn => { fn(); setPage(1) }

 const handleUpdateStatus = async (id, newStatus) => {
 setUpdating(true)
 try {
 await donHangAPI.updateTrangThai(id, { trang_thai: newStatus })
 showToast(`Cập nhật sang "${TRANG_THAI_CFG[newStatus]?.label}"!`)
 setOrders(prev => prev.map(o => o._id === id ? { ...o, trang_thai: newStatus } : o))
 if (viewItem?._id === id) setViewItem(v => ({ ...v, trang_thai: newStatus }))
 } catch {
 showToast('Cập nhật thất bại', 'error')
 } finally {
 setUpdating(false)
 }
 }

 const confirmedOrders = orders.filter(o => o.trang_thai !== 'cho_thanh_toan')
 const stats = {
 cho_xac_nhan: confirmedOrders.filter(o => o.trang_thai === 'cho_xac_nhan').length,
 dang_giao: confirmedOrders.filter(o => o.trang_thai === 'dang_giao').length,
 da_giao: confirmedOrders.filter(o => o.trang_thai === 'da_giao').length,
 huy: confirmedOrders.filter(o => o.trang_thai === 'huy').length,
 }

 return (
 <div className="admin-layout flex h-screen overflow-hidden text-gray-800 bg-[#f8f9fc] transition-colors duration-200" style={{ fontFamily: "'Inter', sans-serif" }}>
 <NhanVienSidebar />
 <main className="flex-1 flex flex-col overflow-hidden">
 <AdminTopbar />
 <div className="flex-1 overflow-y-auto px-6 py-[22px]">

 <div className="flex items-center gap-3 mb-5 flex-wrap animate-slide-up">
 <div className="flex-1">
 <h1 className="text-[22px] font-semibold text-gray-900">Đơn Hàng</h1>
 <p className="text-xs text-gray-400 mt-0.5">{filtered.length} đơn hàng</p>
 </div>
 <button onClick={fetchData}
 className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 transition-all">
 <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Làm mới
 </button>
 </div>

 <div className="grid grid-cols-4 gap-3.5 mb-5">
 {[
 { label: 'Chờ xác nhận', val: stats.cho_xac_nhan, icon: <Clock size={15} color="#ea580c" />, bg: '#fff7ed', clr: '#ea580c' },
 { label: 'Đang giao', val: stats.dang_giao, icon: <Truck size={15} color="#2563eb" />, bg: '#eff4ff', clr: '#2563eb' },
 { label: 'Đã giao', val: stats.da_giao, icon: <CheckCircle size={15} color="#16a34a" />, bg: '#f0fdf4', clr: '#16a34a' },
 { label: 'Đã hủy', val: stats.huy, icon: <XCircle size={15} color="#dc2626" />, bg: '#fef2f2', clr: '#dc2626' },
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

 <div className="admin-card bg-white rounded-[10px] border border-gray-200 p-4 mb-4 shadow-sm animate-slide-up" style={{ animationDelay: '80ms' }}>
 <div className="flex gap-3 flex-wrap">
 <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 h-9 flex-1 min-w-[200px]
 focus-within:border-indigo-400 focus-within:shadow-[0_0_0_3px_rgba(79,70,229,0.08)] transition-all">
 <Search size={13} color="#9ca3af" />
 <input type="text" value={search} onChange={e => resetPage(() => setSearch(e.target.value))}
 placeholder="Tìm mã đơn, tên khách..."
 className="bg-transparent outline-none text-sm text-gray-600 placeholder-gray-400 w-full" />
 {search && <button onClick={() => resetPage(() => setSearch(''))} className="text-gray-400 hover:text-gray-600"><X size={13} /></button>}
 </div>

 <div className="flex items-center gap-1.5">
 <Filter size={13} color="#9ca3af" />
 <select value={filterTT} onChange={e => resetPage(() => setFilterTT(e.target.value))}
 className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-gray-50 outline-none focus:border-indigo-400 transition-all cursor-pointer">
 <option value="">Tất cả trạng thái</option>
 {Object.entries(TRANG_THAI_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
 </select>
 </div>

 <div className="flex items-center gap-1.5">
 <CreditCard size={13} color="#9ca3af" />
 <select value={filterPTTT} onChange={e => resetPage(() => setFilterPTTT(e.target.value))}
 className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-gray-50 outline-none focus:border-indigo-400 transition-all cursor-pointer">
 <option value="">Tất cả thanh toán</option>
 <option value="cod">COD</option>
 <option value="bank_transfer">Chuyển khoản</option>
 <option value="momo">MoMo</option>
 </select>
 </div>

 {(search || filterTT || filterPTTT) && (
 <button onClick={() => resetPage(() => { setSearch(''); setFilterTT(''); setFilterPTTT('') })}
 className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 border border-red-200 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-all">
 <X size={12} /> Xóa bộ lọc
 </button>
 )}
 </div>
 </div>

 <div className="admin-card bg-white rounded-[10px] border border-gray-200 shadow-sm overflow-hidden animate-slide-up" style={{ animationDelay: '120ms' }}>
 <div className="overflow-x-auto">
 <table className="w-full table-fixed border-collapse min-w-[800px]">
 <colgroup>
 <col style={{ width: '11%' }} />
 <col style={{ width: '17%' }} />
 <col style={{ width: '22%' }} />
 <col style={{ width: '12%' }} />
 <col style={{ width: '12%' }} />
 <col style={{ width: '14%' }} />
 <col style={{ width: '7%' }} />
 </colgroup>
 <thead>
 <tr className="bg-gray-50 border-b border-gray-100">
 {['Mã đơn', 'Khách hàng', 'Sản phẩm', 'Tổng tiền', 'Thanh toán', 'Trạng thái', 'Chi tiết'].map(h => (
 <th key={h} className="text-[10px] uppercase tracking-[0.5px] text-gray-400 font-medium px-4 py-3 text-left whitespace-nowrap">{h}</th>
 ))}
 </tr>
 </thead>
 <tbody>
 {loading
 ? Array(6).fill(0).map((_, i) => <SkeletonRow key={i} />)
 : paginated.length === 0
 ? (
 <tr>
 <td colSpan={7} className="text-center py-16">
 <ShoppingBag size={40} className="mx-auto text-gray-200 mb-3" />
 <p className="text-sm text-gray-400 font-medium">Không tìm thấy đơn hàng nào</p>
 </td>
 </tr>
 )
 : paginated.map((o, i) => {
 const addr = parseAddr(o.dia_chi_giao)
 return (
 <tr key={o._id}
 className="border-b border-gray-100 transition-all duration-150 animate-slide-in-right cursor-pointer"
 style={{ background: hoveredRow === o._id ? '#f5f3ff' : 'transparent', animationDelay: `${i * 40}ms` }}
 onMouseEnter={() => setHoveredRow(o._id)}
 onMouseLeave={() => setHoveredRow(null)}
 onClick={() => setViewItem(o)}>
 <td className="px-4 py-3">
 <span className="text-xs font-mono font-semibold text-indigo-600">{o.ma_don_hang}</span>
 </td>
 <td className="px-4 py-3">
 <p className="text-xs font-semibold text-gray-800">{o.nguoi_dung_id?.ho_ten || addr.ten}</p>
 {addr.sdt && <p className="text-[11px] text-gray-400">{addr.sdt}</p>}
 </td>
 <td className="px-4 py-3">
 <p className="text-xs text-gray-700 max-w-[180px] truncate">
 {o.chi_tiet?.[0]?.san_pham_id?.ten_san_pham || 'Sản phẩm'}
 </p>
 {o.chi_tiet?.length > 1 && (
 <p className="text-[11px] text-gray-400">+{o.chi_tiet.length - 1} sản phẩm khác</p>
 )}
 </td>
 <td className="px-4 py-3">
 <p className="text-xs font-bold text-gray-900">{formatVND(o.tien_thanh_toan)}</p>
 {o.giam_gia > 0 && <p className="text-[11px] text-green-600">-{formatVND(o.giam_gia)}</p>}
 </td>
 <td className="px-4 py-3"><PTTTBadge pttt={o.phuong_thuc_tt} /></td>
 <td className="px-4 py-3"><TrangThaiBadge tt={o.trang_thai} /></td>
 <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
 <button onClick={() => setViewItem(o)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-indigo-50 hover:text-indigo-600 transition-all duration-150 hover:scale-110">
 <Eye size={14} />
 </button>
 </td>
 </tr>
 )
 })
 }
 </tbody>
 </table>
 </div>

 {!loading && filtered.length > 0 && (
 <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50">
 <span className="text-xs text-gray-400">
 Hiển thị {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length} đơn
 </span>
 <div className="flex items-center gap-1">
 <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all border border-gray-200 bg-white">
 <ChevronLeft size={14} />
 </button>
 {Array.from({ length: totalPages }, (_, i) => i + 1)
 .filter(n => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
 .reduce((acc, n, i, arr) => { if (i > 0 && n - arr[i-1] > 1) acc.push('...'); acc.push(n); return acc }, [])
 .map((n, i) => n === '...'
 ? <span key={`d${i}`} className="px-1 text-gray-400 text-xs">···</span>
 : <button key={n} onClick={() => setPage(n)}
 className={`w-8 h-8 rounded-lg text-xs font-medium transition-all duration-150
 ${page === n ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
 {n}
 </button>
 )
 }
 <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all border border-gray-200 bg-white">
 <ChevronRight size={14} />
 </button>
 </div>
 </div>
 )}
 </div>

 </div>
 </main>

 <ChiTietModal open={!!viewItem} item={viewItem} onClose={() => setViewItem(null)}
 onUpdateStatus={handleUpdateStatus} updating={updating} />
 {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
 </div>
 )
}
