import { useState, useEffect, useCallback } from 'react'
import {
 FileBarChart2, Clock, CheckCircle2, AlertCircle,
 X, AlertTriangle, RefreshCw, Send, Inbox, Eye
} from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import api from '../../services/api'

const LOAI_OPTS = [
 { value: 'su_co', label: 'Sự cố', color: '#ef4444', bg: '#fef2f2' },
 { value: 'de_xuat', label: 'Đề xuất', color: '#16a34a', bg: '#f0fdf4' },
 { value: 'cap_nhat', label: 'Cập nhật', color: '#2563eb', bg: '#eff4ff' },
 { value: 'khac', label: 'Khác', color: '#6b7280', bg: '#f9fafb' },
]
const MUC_DO_OPTS = [
 { value: 'thap', label: 'Thấp', color: '#16a34a', bg: '#f0fdf4' },
 { value: 'trung', label: 'Trung bình',color: '#ca8a04', bg: '#fef9c3' },
 { value: 'cao', label: 'Cao', color: '#ea580c', bg: '#fff7ed' },
 { value: 'khan_cap', label: 'Khẩn cấp', color: '#dc2626', bg: '#fef2f2' },
]
const TRANG_THAI_CFG = {
 cho_doc: { label: 'Chờ đọc', color: '#ca8a04', bg: '#fef9c3' },
 da_doc: { label: 'Đã đọc', color: '#2563eb', bg: '#eff4ff' },
 da_xu_ly: { label: 'Đã xử lý', color: '#16a34a', bg: '#f0fdf4' },
}

function getBadge(opts, value) {
 const c = opts.find(o => o.value === value)
 if (!c) return null
 return (
 <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium"
 style={{ background: c.bg, color: c.color }}>
 {c.label}
 </span>
 )
}

function fmtDate(str) {
 if (!str) return '—'
 return new Date(str).toLocaleDateString('vi-VN', {
 day: '2-digit', month: '2-digit', year: 'numeric',
 hour: '2-digit', minute: '2-digit'
 })
}

function SkeletonRow() {
 return (
 <tr className="border-b border-gray-100">
 {Array(7).fill(0).map((_, i) => (
 <td key={i} className="px-4 py-3">
 <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: i === 0 ? '80%' : '60%' }} />
 </td>
 ))}
 </tr>
 )
}

/* ─── Modal chi tiết + phản hồi ─── */
function BaoCaoModal({ item, onClose, onUpdate }) {
 const [phan_hoi, setPhanHoi] = useState(item.phan_hoi || '')
 const [trang_thai, setTrangThai] = useState(item.trang_thai)
 const [saving, setSaving] = useState(false)
 const [saved, setSaved] = useState(false)

 const handleSave = async () => {
 setSaving(true)
 try {
 const res = await api.patch(`/bao-cao/${item._id}`, { phan_hoi, trang_thai })
 onUpdate(res.data)
 setSaved(true)
 setTimeout(() => { setSaved(false) }, 2000)
 } catch {
 // silent
 } finally {
 setSaving(false)
 }
 }

 const mucDoCfg = MUC_DO_OPTS.find(m => m.value === item.muc_do)

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
 style={{ background: 'rgba(0,0,0,0.40)', backdropFilter: 'blur(4px)' }}
 onClick={e => { if (e.target === e.currentTarget) onClose() }}>
 <div className="admin-card bg-white rounded-[14px] shadow-2xl w-full max-w-xl animate-slide-up overflow-hidden">
 {/* Header */}
 <div className="flex items-start justify-between p-5 border-b border-gray-100">
 <div className="flex-1 min-w-0 pr-4">
 <div className="flex items-center gap-2 mb-1.5 flex-wrap">
 {getBadge(LOAI_OPTS, item.loai)}
 <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium"
 style={{ background: mucDoCfg?.bg, color: mucDoCfg?.color }}>
 {item.muc_do === 'khan_cap' && <AlertTriangle size={10} className="mr-1" />}
 {mucDoCfg?.label}
 </span>
 </div>
 <h3 className="text-[15px] font-semibold text-gray-900 leading-tight">{item.tieu_de}</h3>
 <p className="text-[11px] text-gray-400 mt-1">
 Từ: <span className="font-medium text-gray-600">{item.ten_nhan_vien}</span> · {fmtDate(item.createdAt)}
 </p>
 </div>
 <button onClick={onClose}
 className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg p-1 transition-all flex-shrink-0">
 <X size={18} />
 </button>
 </div>

 <div className="p-5 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 200px)' }}>
 {/* Nội dung */}
 <p className="text-[11px] font-medium text-gray-400 uppercase tracking-[0.5px] mb-2">Nội dung báo cáo</p>
 <div className="bg-gray-50 rounded-[8px] p-3 mb-5 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap border border-gray-100">
 {item.noi_dung}
 </div>

 {/* Cập nhật trạng thái */}
 <div className="mb-4">
 <p className="text-[11px] font-medium text-gray-400 uppercase tracking-[0.5px] mb-2">Trạng thái</p>
 <div className="flex gap-2">
 {Object.entries(TRANG_THAI_CFG).map(([val, cfg]) => (
 <button key={val} onClick={() => setTrangThai(val)}
 className="flex-1 py-1.5 rounded-[7px] border text-xs font-medium transition-all duration-150"
 style={{
 background: trang_thai === val ? cfg.bg : '#f9fafb',
 borderColor: trang_thai === val ? cfg.color : '#e5e7eb',
 color: trang_thai === val ? cfg.color : '#6b7280',
 }}>
 {cfg.label}
 </button>
 ))}
 </div>
 </div>

 {/* Phản hồi */}
 <div className="mb-4">
 <p className="text-[11px] font-medium text-gray-400 uppercase tracking-[0.5px] mb-2">Phản hồi cho nhân viên</p>
 <textarea value={phan_hoi} onChange={e => setPhanHoi(e.target.value)}
 placeholder="Nhập phản hồi, hướng xử lý... (nhân viên sẽ thấy nội dung này)"
 rows={4}
 className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm bg-gray-50 resize-none
 outline-none focus:border-blue-400 focus:bg-white focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)]
 transition-all" />
 </div>

 <div className="flex items-center gap-3">
 {saved && (
 <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium animate-fade-in">
 <CheckCircle2 size={13} /> Đã lưu
 </span>
 )}
 <button onClick={handleSave} disabled={saving}
 className="ml-auto flex items-center gap-2 bg-blue-600 text-white rounded-[8px] px-5 py-2 text-sm font-medium
 hover:bg-blue-700 hover:shadow-[0_4px_14px_rgba(37,99,235,0.4)]
 hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed">
 <Send size={14} /> {saving ? 'Đang lưu...' : 'Lưu phản hồi'}
 </button>
 </div>
 </div>
 </div>
 </div>
 )
}

/* ─── Trang chính Admin ─── */
export default function AdminBaoCao() {
 const [reports, setReports] = useState([])
 const [loading, setLoading] = useState(true)
 const [search, setSearch] = useState('')
 const [filterLoai, setFilterLoai] = useState('')
 const [filterMucDo, setFilterMucDo] = useState('')
 const [filterTT, setFilterTT] = useState('')
 const [viewItem, setViewItem] = useState(null)
 const [hoveredRow, setHoveredRow] = useState(null)

 const MOCK = [
 { _id: '1', tieu_de: 'Máy tính kho bị lỗi liên tục', loai: 'su_co', muc_do: 'cao', trang_thai: 'da_xu_ly', ten_nhan_vien: 'Trần Văn An', noi_dung: 'Máy tính tại khu vực kho A bị treo liên tục từ sáng sớm.', phan_hoi: 'Đã xử lý.', createdAt: new Date(Date.now()-2*86400000).toISOString(), updatedAt: new Date(Date.now()-86400000).toISOString() },
 { _id: '2', tieu_de: 'Đề xuất thêm máy quét mã vạch', loai: 'de_xuat', muc_do: 'trung', trang_thai: 'da_doc', ten_nhan_vien: 'Nguyễn Thị Bình', noi_dung: 'Chỉ có 1 máy quét, hay phải chờ đợi.', phan_hoi: '', createdAt: new Date(Date.now()-5*86400000).toISOString(), updatedAt: new Date(Date.now()-5*86400000).toISOString() },
 { _id: '3', tieu_de: 'Tồn kho lệch 15 sản phẩm Sony', loai: 'su_co', muc_do: 'khan_cap', trang_thai: 'cho_doc', ten_nhan_vien: 'Lê Minh Tuấn', noi_dung: 'Kiểm tra phát hiện lệch 15 sp tai nghe Sony so với hệ thống.', phan_hoi: '', createdAt: new Date(Date.now()-30*60000).toISOString(), updatedAt: new Date(Date.now()-30*60000).toISOString() },
 { _id: '4', tieu_de: 'Cập nhật lịch trực cuối tháng', loai: 'cap_nhat', muc_do: 'thap', trang_thai: 'cho_doc', ten_nhan_vien: 'Phạm Thu Hà', noi_dung: 'Xin cập nhật lịch trực tháng 4 cho bộ phận bán hàng.', phan_hoi: '', createdAt: new Date(Date.now()-2*3600000).toISOString(), updatedAt: new Date(Date.now()-2*3600000).toISOString() },
 ]

 const fetchReports = useCallback(async () => {
 setLoading(true)
 try {
 const res = await api.get('/bao-cao')
 setReports(res.data.length > 0 ? res.data : MOCK)
 } catch {
 setReports(MOCK)
 } finally {
 setLoading(false)
 }
 }, [])

 useEffect(() => { fetchReports() }, [fetchReports])

 const handleUpdate = (updated) => {
 setReports(prev => prev.map(r => r._id === updated._id ? updated : r))
 setViewItem(updated)
 }

 // Marks as 'da_doc' when opening
 const handleOpen = async (item) => {
 setViewItem(item)
 if (item.trang_thai === 'cho_doc') {
 try {
 const res = await api.patch(`/bao-cao/${item._id}`, { trang_thai: 'da_doc' })
 setReports(prev => prev.map(r => r._id === item._id ? res.data : r))
 setViewItem(res.data)
 } catch { /* silent */ }
 }
 }

 const filtered = reports.filter(r => {
 const q = search.toLowerCase()
 const matchQ = !q || r.tieu_de?.toLowerCase().includes(q) || r.ten_nhan_vien?.toLowerCase().includes(q)
 return matchQ
 && (!filterLoai || r.loai === filterLoai)
 && (!filterMucDo || r.muc_do === filterMucDo)
 && (!filterTT || r.trang_thai === filterTT)
 })

 const stats = {
 tong: reports.length,
 cho_doc: reports.filter(r => r.trang_thai === 'cho_doc').length,
 khan_cap: reports.filter(r => r.muc_do === 'khan_cap' && r.trang_thai !== 'da_xu_ly').length,
 da_xu_ly: reports.filter(r => r.trang_thai === 'da_xu_ly').length,
 }

 const hasFilter = search || filterLoai || filterMucDo || filterTT

 return (
 <div className="admin-layout flex h-screen overflow-hidden text-gray-800 bg-[#f8f9fc] transition-colors duration-200" style={{ fontFamily: "'Inter', sans-serif" }}>
 <AdminSidebar />
 <main className="flex-1 flex flex-col overflow-hidden">
 <AdminTopbar />
 <div className="flex-1 overflow-y-auto px-6 py-[22px]">

 {/* Header */}
 <div className="flex items-center gap-2.5 mb-5 animate-slide-up">
 <div className="w-9 h-9 rounded-[10px] bg-blue-50 flex items-center justify-center flex-shrink-0">
 <Inbox size={18} color="#2563eb" />
 </div>
 <div className="flex-1">
 <h1 className="text-[22px] font-semibold text-gray-900 leading-tight">Báo cáo nhân viên</h1>
 <p className="text-xs text-gray-400">Xem và phản hồi báo cáo từ nhân viên</p>
 </div>
 <button onClick={fetchReports}
 className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 transition-all">
 <RefreshCw size={12} /> Làm mới
 </button>
 </div>

 {/* Stats */}
 <div className="grid grid-cols-4 gap-3 mb-5">
 {[
 { label: 'Tổng báo cáo', value: stats.tong, color: '#2563eb', bg: '#eff4ff', icon: FileBarChart2 },
 { label: 'Chờ đọc', value: stats.cho_doc, color: '#ca8a04', bg: '#fef9c3', icon: Clock },
 { label: 'Khẩn cấp', value: stats.khan_cap, color: '#dc2626', bg: '#fef2f2', icon: AlertTriangle },
 { label: 'Đã xử lý', value: stats.da_xu_ly, color: '#16a34a', bg: '#f0fdf4', icon: CheckCircle2 },
 ].map((s, i) => {
 const Icon = s.icon
 return (
 <div key={s.label}
 className="admin-card bg-white rounded-[10px] border border-gray-200 p-4 shadow-sm flex items-center gap-3 animate-slide-up"
 style={{ animationDelay: `${i * 60}ms` }}>
 <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: s.bg }}>
 <Icon size={16} color={s.color} />
 </div>
 <div>
 <div className="text-[11px] text-gray-500">{s.label}</div>
 <div className="text-xl font-semibold" style={{ color: s.color }}>{s.value}</div>
 </div>
 </div>
 )
 })}
 </div>

 {/* Khẩn cấp alert */}
 {stats.khan_cap > 0 && (
 <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-[10px] px-4 py-3 mb-4 animate-slide-up">
 <AlertTriangle size={15} className="text-red-600 flex-shrink-0" />
 <p className="text-sm font-medium text-red-700">
 Có <strong>{stats.khan_cap}</strong> báo cáo khẩn cấp chưa xử lý — cần xem ngay!
 </p>
 </div>
 )}

 {/* Bảng */}
 <div className="admin-card bg-white rounded-[10px] border border-gray-200 shadow-sm overflow-hidden animate-slide-up" style={{ animationDelay: '120ms' }}>
 {/* Toolbar */}
 <div className="flex items-center gap-3 p-4 border-b border-gray-100 flex-wrap">
 <div className="relative">
 <input value={search} onChange={e => setSearch(e.target.value)}
 placeholder="Tìm theo tiêu đề, nhân viên..."
 className="border border-gray-200 rounded-[7px] pl-3 pr-8 py-1.5 text-xs bg-gray-50 w-56
 outline-none focus:border-blue-400 focus:bg-white transition-all" />
 {search && (
 <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
 <X size={13} />
 </button>
 )}
 </div>
 <select value={filterLoai} onChange={e => setFilterLoai(e.target.value)}
 className="border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs bg-gray-50 outline-none focus:border-blue-400 transition-all">
 <option value="">Tất cả loại</option>
 {LOAI_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
 </select>
 <select value={filterMucDo} onChange={e => setFilterMucDo(e.target.value)}
 className="border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs bg-gray-50 outline-none focus:border-blue-400 transition-all">
 <option value="">Tất cả mức độ</option>
 {MUC_DO_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
 </select>
 <select value={filterTT} onChange={e => setFilterTT(e.target.value)}
 className="border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs bg-gray-50 outline-none focus:border-blue-400 transition-all">
 <option value="">Tất cả trạng thái</option>
 {Object.entries(TRANG_THAI_CFG).map(([val, cfg]) => (
 <option key={val} value={val}>{cfg.label}</option>
 ))}
 </select>
 {hasFilter && (
 <button onClick={() => { setSearch(''); setFilterLoai(''); setFilterMucDo(''); setFilterTT('') }}
 className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 border border-red-200 rounded-[7px] px-3 py-1.5 hover:bg-red-50 transition-all">
 <X size={12} /> Xóa bộ lọc
 </button>
 )}
 <span className="ml-auto text-xs text-gray-400">{filtered.length} báo cáo</span>
 </div>

 <div className="overflow-x-auto">
 <table className="w-full table-fixed border-collapse min-w-[700px]">
 <colgroup>
 <col style={{ width: '28%' }} />
 <col style={{ width: '16%' }} />
 <col style={{ width: '12%' }} />
 <col style={{ width: '12%' }} />
 <col style={{ width: '13%' }} />
 <col style={{ width: '12%' }} />
 <col style={{ width: '7%' }} />
 </colgroup>
 <thead>
 <tr className="bg-gray-50 border-b border-gray-100">
 {['Tiêu đề', 'Nhân viên', 'Loại', 'Mức độ', 'Trạng thái', 'Ngày gửi', 'Chi tiết'].map(h => (
 <th key={h} className="text-[10px] uppercase tracking-[0.5px] text-gray-400 font-medium px-4 py-3 text-left">
 {h}
 </th>
 ))}
 </tr>
 </thead>
 <tbody>
 {loading
 ? Array(5).fill(0).map((_, i) => <SkeletonRow key={i} />)
 : filtered.length === 0
 ? (
 <tr>
 <td colSpan={7} className="text-center py-16">
 <Inbox size={40} className="mx-auto text-gray-200 mb-3" />
 <p className="text-sm text-gray-400 font-medium">Không có báo cáo nào</p>
 </td>
 </tr>
 )
 : filtered.map((r, i) => (
 <tr key={r._id}
 className="border-b border-gray-100 transition-all duration-150 animate-slide-in-right cursor-pointer"
 style={{
 background: hoveredRow === r._id ? '#f8faff' : 'transparent',
 animationDelay: `${i * 40}ms`,
 fontWeight: r.trang_thai === 'cho_doc' ? 600 : 400,
 }}
 onMouseEnter={() => setHoveredRow(r._id)}
 onMouseLeave={() => setHoveredRow(null)}
 onClick={() => handleOpen(r)}>
 <td className="px-4 py-3">
 <div className="flex items-center gap-2">
 {r.trang_thai === 'cho_doc' && (
 <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
 )}
 {r.muc_do === 'khan_cap' && r.trang_thai !== 'da_xu_ly' && (
 <AlertTriangle size={12} className="text-red-500 flex-shrink-0" />
 )}
 <span className="text-xs text-gray-800 truncate">{r.tieu_de}</span>
 </div>
 </td>
 <td className="px-4 py-3 text-xs text-gray-600 truncate">{r.ten_nhan_vien || r.nhan_vien_id?.ho_ten || '—'}</td>
 <td className="px-4 py-3">{getBadge(LOAI_OPTS, r.loai)}</td>
 <td className="px-4 py-3">{getBadge(MUC_DO_OPTS, r.muc_do)}</td>
 <td className="px-4 py-3">
 <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium"
 style={{
 background: TRANG_THAI_CFG[r.trang_thai]?.bg,
 color: TRANG_THAI_CFG[r.trang_thai]?.color,
 }}>
 {TRANG_THAI_CFG[r.trang_thai]?.label}
 </span>
 </td>
 <td className="px-4 py-3 text-[11px] text-gray-500">{fmtDate(r.createdAt)}</td>
 <td className="px-4 py-3">
 <button className="flex items-center gap-1 text-[11px] text-blue-600 hover:underline font-medium">
 <Eye size={12} /> Xem
 </button>
 </td>
 </tr>
 ))
 }
 </tbody>
 </table>
 </div>
 </div>

 </div>
 </main>

 {viewItem && <BaoCaoModal item={viewItem} onClose={() => setViewItem(null)} onUpdate={handleUpdate} />}
 </div>
 )
}
