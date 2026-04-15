import { useState, useEffect, useCallback } from 'react'
import {
 Send, FileBarChart2, Clock, CheckCircle2, AlertCircle,
 ChevronDown, X, AlertTriangle, RefreshCw, Plus
} from 'lucide-react'
import NhanVienSidebar from '../../components/admin/NhanVienSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const LOAI_OPTS = [
 { value: 'su_co', label: 'Sự cố', color: '#ef4444', bg: '#fef2f2', border: '#fecaca' },
 { value: 'de_xuat', label: 'Đề xuất', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
 { value: 'cap_nhat', label: 'Cập nhật', color: '#2563eb', bg: '#eff4ff', border: '#bfdbfe' },
 { value: 'khac', label: 'Khác', color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb' },
]
const MUC_DO_OPTS = [
 { value: 'thap', label: 'Thấp', color: '#16a34a', bg: '#f0fdf4' },
 { value: 'trung', label: 'Trung bình', color: '#ca8a04', bg: '#fef9c3' },
 { value: 'cao', label: 'Cao', color: '#ea580c', bg: '#fff7ed' },
 { value: 'khan_cap', label: 'Khẩn cấp', color: '#dc2626', bg: '#fef2f2' },
]
const TRANG_THAI_CFG = {
 cho_doc: { label: 'Chờ đọc', color: '#ca8a04', bg: '#fef9c3', icon: Clock },
 da_doc: { label: 'Đã đọc', color: '#2563eb', bg: '#eff4ff', icon: CheckCircle2 },
 da_xu_ly: { label: 'Đã xử lý', color: '#16a34a', bg: '#f0fdf4', icon: CheckCircle2 },
}

function getBadge(cfg, value) {
 const c = cfg.find(o => o.value === value)
 if (!c) return null
 return (
 <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium"
 style={{ background: c.bg, color: c.color }}>
 {c.label}
 </span>
 )
}

function StatusBadge({ trang_thai }) {
 const cfg = TRANG_THAI_CFG[trang_thai] || TRANG_THAI_CFG.cho_doc
 const Icon = cfg.icon
 return (
 <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium"
 style={{ background: cfg.bg, color: cfg.color }}>
 <Icon size={11} /> {cfg.label}
 </span>
 )
}

function fmtDate(str) {
 if (!str) return '—'
 const d = new Date(str)
 return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/* ─── Form gửi báo cáo ─── */
function GuiBaoCaoPanel({ onSent, user }) {
 const [tieu_de, setTieuDe] = useState('')
 const [noi_dung, setNoiDung] = useState('')
 const [loai, setLoai] = useState('su_co')
 const [muc_do, setMucDo] = useState('trung')
 const [sending, setSending] = useState(false)
 const [error, setError] = useState('')

 const loaiCfg = LOAI_OPTS.find(l => l.value === loai)
 const mucDoCfg = MUC_DO_OPTS.find(m => m.value === muc_do)

 const handleSend = async () => {
 if (!tieu_de.trim()) { setError('Vui lòng nhập tiêu đề.'); return }
 if (!noi_dung.trim()) { setError('Vui lòng nhập nội dung.'); return }
 setError('')
 setSending(true)
 try {
 await api.post('/bao-cao', {
 tieu_de: tieu_de.trim(),
 noi_dung: noi_dung.trim(),
 loai,
 muc_do,
 nhan_vien_id: user?._id || null,
 ten_nhan_vien: user?.ho_ten || 'Nhân viên',
 })
 setTieuDe(''); setNoiDung('')
 setLoai('su_co'); setMucDo('trung')
 onSent()
 } catch (e) {
 setError(e?.response?.data?.message || 'Gửi thất bại, thử lại sau.')
 } finally {
 setSending(false)
 }
 }

 return (
 <div className="admin-card bg-white rounded-[10px] border border-gray-200 shadow-sm p-6 animate-slide-up">
 <div className="flex items-center gap-2.5 mb-5">
 <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
 <Plus size={16} color="#4f46e5" />
 </div>
 <h2 className="text-[15px] font-semibold text-gray-900">Tạo báo cáo mới</h2>
 </div>

 <div className="grid grid-cols-2 gap-4 mb-4">
 {/* Loại */}
 <div>
 <label className="text-[11px] font-medium text-gray-500 uppercase tracking-[0.5px] mb-1.5 block">Loại báo cáo</label>
 <div className="grid grid-cols-2 gap-2">
 {LOAI_OPTS.map(o => (
 <button key={o.value} onClick={() => setLoai(o.value)}
 className="flex items-center gap-2 px-3 py-2 rounded-[8px] border text-xs font-medium transition-all duration-150"
 style={{
 background: loai === o.value ? o.bg : '#f9fafb',
 borderColor: loai === o.value ? o.color : '#e5e7eb',
 color: loai === o.value ? o.color : '#6b7280',
 boxShadow: loai === o.value ? `0 0 0 2px ${o.color}22` : undefined,
 }}>
 <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: o.color }} />
 {o.label}
 </button>
 ))}
 </div>
 </div>

 {/* Mức độ */}
 <div>
 <label className="text-[11px] font-medium text-gray-500 uppercase tracking-[0.5px] mb-1.5 block">Mức độ ưu tiên</label>
 <div className="grid grid-cols-2 gap-2">
 {MUC_DO_OPTS.map(o => (
 <button key={o.value} onClick={() => setMucDo(o.value)}
 className="flex items-center gap-2 px-3 py-2 rounded-[8px] border text-xs font-medium transition-all duration-150"
 style={{
 background: muc_do === o.value ? o.bg : '#f9fafb',
 borderColor: muc_do === o.value ? o.color : '#e5e7eb',
 color: muc_do === o.value ? o.color : '#6b7280',
 boxShadow: muc_do === o.value ? `0 0 0 2px ${o.color}22` : undefined,
 }}>
 {muc_do === o.value && o.value === 'khan_cap' && <AlertTriangle size={11} />}
 {o.label}
 </button>
 ))}
 </div>
 </div>
 </div>

 {/* Tiêu đề */}
 <div className="mb-4">
 <label className="text-[11px] font-medium text-gray-500 uppercase tracking-[0.5px] mb-1.5 block">Tiêu đề</label>
 <input value={tieu_de} onChange={e => setTieuDe(e.target.value)}
 placeholder="Mô tả ngắn gọn về vấn đề hoặc đề xuất..."
 className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm bg-gray-50
 outline-none focus:border-indigo-400 focus:bg-white focus:shadow-[0_0_0_3px_rgba(79,70,229,0.08)]
 transition-all" />
 </div>

 {/* Nội dung */}
 <div className="mb-4">
 <label className="text-[11px] font-medium text-gray-500 uppercase tracking-[0.5px] mb-1.5 block">Nội dung chi tiết</label>
 <textarea value={noi_dung} onChange={e => setNoiDung(e.target.value)}
 placeholder="Mô tả chi tiết vấn đề, bước xảy ra, tác động... Càng cụ thể admin càng dễ xử lý."
 rows={5}
 className="w-full border border-gray-200 rounded-[8px] px-3 py-2 text-sm bg-gray-50 resize-none
 outline-none focus:border-indigo-400 focus:bg-white focus:shadow-[0_0_0_3px_rgba(79,70,229,0.08)]
 transition-all" />
 </div>

 {error && (
 <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-xs rounded-[8px] px-3 py-2 mb-4">
 <AlertCircle size={13} /> {error}
 </div>
 )}

 {/* Footer */}
 <div className="flex items-center justify-between">
 <div className="flex items-center gap-2">
 <span className="text-[11px] px-2 py-0.5 rounded-md font-medium"
 style={{ background: loaiCfg.bg, color: loaiCfg.color }}>{loaiCfg.label}</span>
 <span className="text-[11px] px-2 py-0.5 rounded-md font-medium"
 style={{ background: mucDoCfg.bg, color: mucDoCfg.color }}>{mucDoCfg.label}</span>
 </div>
 <button onClick={handleSend} disabled={sending}
 className="flex items-center gap-2 bg-indigo-600 text-white rounded-[8px] px-5 py-2 text-sm font-medium
 hover:bg-indigo-700 hover:shadow-[0_4px_14px_rgba(79,70,229,0.4)]
 hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed">
 <Send size={14} /> {sending ? 'Đang gửi...' : 'Gửi báo cáo'}
 </button>
 </div>
 </div>
 )
}

/* ─── Chi tiết báo cáo modal ─── */
function BaoCaoModal({ item, onClose }) {
 if (!item) return null
 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
 style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)' }}
 onClick={e => { if (e.target === e.currentTarget) onClose() }}>
 <div className="admin-card bg-white rounded-[14px] shadow-2xl w-full max-w-lg animate-slide-up" style={{ animationDelay: '0ms' }}>
 <div className="flex items-start justify-between p-5 border-b border-gray-100">
 <div>
 <h3 className="text-[15px] font-semibold text-gray-900 mb-1">{item.tieu_de}</h3>
 <div className="flex items-center gap-2 flex-wrap">
 {getBadge(LOAI_OPTS, item.loai)}
 {getBadge(MUC_DO_OPTS, item.muc_do)}
 <StatusBadge trang_thai={item.trang_thai} />
 </div>
 </div>
 <button onClick={onClose}
 className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg p-1 transition-all">
 <X size={18} />
 </button>
 </div>

 <div className="p-5">
 <p className="text-[11px] font-medium text-gray-400 uppercase tracking-[0.5px] mb-2">Nội dung</p>
 <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap bg-gray-50 rounded-[8px] p-3 mb-4">
 {item.noi_dung}
 </p>

 {item.phan_hoi && (
 <>
 <p className="text-[11px] font-medium text-gray-400 uppercase tracking-[0.5px] mb-2">Phản hồi từ Admin</p>
 <div className="bg-indigo-50 border border-indigo-100 rounded-[8px] p-3 mb-4">
 <p className="text-sm text-indigo-800 leading-relaxed">{item.phan_hoi}</p>
 </div>
 </>
 )}

 <div className="text-[11px] text-gray-400">Gửi lúc: {fmtDate(item.createdAt)}</div>
 {item.updatedAt !== item.createdAt && (
 <div className="text-[11px] text-gray-400">Cập nhật: {fmtDate(item.updatedAt)}</div>
 )}
 </div>
 </div>
 </div>
 )
}

/* ─── Trang chính ─── */
export default function NhanVienBaoCao() {
 const { user } = useAuth()
 const [tab, setTab] = useState('gui') // 'gui' | 'lich-su'
 const [reports, setReports] = useState([])
 const [loading, setLoading] = useState(false)
 const [filterTT, setFilterTT] = useState('')
 const [viewItem, setViewItem] = useState(null)
 const [sentFlash, setSentFlash] = useState(false)

 // Mock data khi chưa đăng nhập hoặc API chưa sẵn sàng
 const MOCK_REPORTS = [
 { _id: '1', tieu_de: 'Máy tính bàn kho bị lỗi', loai: 'su_co', muc_do: 'cao', trang_thai: 'da_xu_ly', noi_dung: 'Máy tính tại khu vực kho A bị treo liên tục từ sáng sớm, ảnh hưởng đến việc nhập kho.', phan_hoi: 'Đã liên hệ IT xử lý, máy đã được thay thế.', createdAt: new Date(Date.now() - 2*24*3600000).toISOString(), updatedAt: new Date(Date.now() - 1*24*3600000).toISOString() },
 { _id: '2', tieu_de: 'Đề xuất thêm máy quét mã vạch', loai: 'de_xuat', muc_do: 'trung', trang_thai: 'da_doc', noi_dung: 'Hiện tại chỉ có 1 máy quét cho toàn kho, thường xuyên phải chờ đợi, đề xuất mua thêm 2 máy.', phan_hoi: '', createdAt: new Date(Date.now() - 5*24*3600000).toISOString(), updatedAt: new Date(Date.now() - 5*24*3600000).toISOString() },
 { _id: '3', tieu_de: 'Hàng tồn kho không khớp hệ thống', loai: 'su_co', muc_do: 'khan_cap', trang_thai: 'cho_doc', noi_dung: 'Kiểm tra thực tế phát hiện lệch 15 sản phẩm tai nghe Sony so với hệ thống.', phan_hoi: '', createdAt: new Date(Date.now() - 30*60000).toISOString(), updatedAt: new Date(Date.now() - 30*60000).toISOString() },
 ]

 const fetchReports = useCallback(async () => {
 setLoading(true)
 try {
 if (user?._id) {
 const res = await api.get(`/bao-cao/cua-toi/${user._id}`)
 setReports(Array.isArray(res.data) ? res.data : [])
 } else {
 setReports(MOCK_REPORTS)
 }
 } catch {
 setReports(MOCK_REPORTS)
 } finally {
 setLoading(false)
 }
 }, [user?._id])

 useEffect(() => {
 if (tab === 'lich-su') fetchReports()
 }, [tab, fetchReports])

 const handleSent = () => {
 setSentFlash(true)
 setTimeout(() => setSentFlash(false), 3500)
 if (tab === 'lich-su') fetchReports()
 }

 const filtered = filterTT ? reports.filter(r => r.trang_thai === filterTT) : reports

 const stats = {
 tong: reports.length,
 cho_doc: reports.filter(r => r.trang_thai === 'cho_doc').length,
 da_xu_ly: reports.filter(r => r.trang_thai === 'da_xu_ly').length,
 }

 return (
 <div className="admin-layout flex h-screen overflow-hidden text-gray-800 bg-[#f8f9fc] transition-colors duration-200" style={{ fontFamily: "'Inter', sans-serif" }}>
 <NhanVienSidebar />
 <main className="flex-1 flex flex-col overflow-hidden">
 <AdminTopbar />
 <div className="flex-1 overflow-y-auto px-6 py-[22px]">

 {/* Header */}
 <div className="flex items-center gap-2.5 mb-5 animate-slide-up">
 <div className="w-9 h-9 rounded-[10px] bg-indigo-50 flex items-center justify-center flex-shrink-0">
 <FileBarChart2 size={18} color="#4f46e5" />
 </div>
 <div>
 <h1 className="text-[22px] font-semibold text-gray-900 leading-tight">Báo cáo của tôi</h1>
 <p className="text-xs text-gray-400">Gửi và theo dõi phản hồi từ quản lý</p>
 </div>
 </div>

 {/* Flash thành công */}
 {sentFlash && (
 <div className="flex items-center gap-2.5 bg-green-50 border border-green-200 rounded-[10px] px-4 py-3 mb-4 animate-slide-up">
 <CheckCircle2 size={16} className="text-green-600 flex-shrink-0" />
 <p className="text-sm font-medium text-green-700">Báo cáo đã được gửi thành công! Admin sẽ phản hồi sớm nhất có thể.</p>
 </div>
 )}

 {/* Stats mini */}
 <div className="grid grid-cols-3 gap-3 mb-5">
 {[
 { label: 'Tổng báo cáo', value: stats.tong, color: '#4f46e5', bg: '#eef2ff' },
 { label: 'Chờ xử lý', value: stats.cho_doc, color: '#ca8a04', bg: '#fef9c3' },
 { label: 'Đã xử lý', value: stats.da_xu_ly, color: '#16a34a', bg: '#f0fdf4' },
 ].map((s, i) => (
 <div key={s.label} className="admin-card bg-white rounded-[10px] border border-gray-200 p-4 shadow-sm animate-slide-up"
 style={{ animationDelay: `${i * 60}ms` }}>
 <div className="text-xs text-gray-500 mb-1">{s.label}</div>
 <div className="text-2xl font-semibold" style={{ color: s.color }}>{s.value}</div>
 </div>
 ))}
 </div>

 {/* Tabs */}
 <div className="flex gap-1 bg-gray-100 p-1 rounded-[10px] mb-5 w-fit">
 {[{ key: 'gui', label: 'Tạo báo cáo' }, { key: 'lich-su', label: 'Lịch sử' }].map(t => (
 <button key={t.key} onClick={() => setTab(t.key)}
 className={`px-4 py-1.5 rounded-[8px] text-xs font-medium transition-all duration-150 ${
 tab === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
 }`}>
 {t.label}
 </button>
 ))}
 </div>

 {/* Content */}
 {tab === 'gui' ? (
 <GuiBaoCaoPanel onSent={() => { handleSent(); setTab('lich-su') }} user={user} />
 ) : (
 <div className="admin-card bg-white rounded-[10px] border border-gray-200 shadow-sm overflow-hidden animate-slide-up">
 {/* Toolbar */}
 <div className="flex items-center gap-3 p-4 border-b border-gray-100">
 <select value={filterTT} onChange={e => setFilterTT(e.target.value)}
 className="border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs bg-gray-50
 outline-none focus:border-indigo-400 transition-all">
 <option value="">Tất cả trạng thái</option>
 <option value="cho_doc">Chờ đọc</option>
 <option value="da_doc">Đã đọc</option>
 <option value="da_xu_ly">Đã xử lý</option>
 </select>
 <button onClick={fetchReports}
 className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded-[7px] px-3 py-1.5 hover:bg-gray-50 transition-all">
 <RefreshCw size={12} /> Làm mới
 </button>
 <span className="ml-auto text-xs text-gray-400">{filtered.length} báo cáo</span>
 </div>

 {/* Table */}
 <div className="overflow-x-auto">
 <table className="w-full table-fixed border-collapse min-w-[640px]">
 <colgroup>
 <col style={{ width: '35%' }} />
 <col style={{ width: '14%' }} />
 <col style={{ width: '14%' }} />
 <col style={{ width: '16%' }} />
 <col style={{ width: '14%' }} />
 <col style={{ width: '7%' }} />
 </colgroup>
 <thead>
 <tr className="bg-gray-50 border-b border-gray-100">
 {['Tiêu đề', 'Loại', 'Mức độ', 'Trạng thái', 'Ngày gửi', 'Chi tiết'].map(h => (
 <th key={h} className="text-[10px] uppercase tracking-[0.5px] text-gray-400 font-medium px-4 py-3 text-left">
 {h}
 </th>
 ))}
 </tr>
 </thead>
 <tbody>
 {loading
 ? Array(4).fill(0).map((_, i) => (
 <tr key={i}>
 {Array(6).fill(0).map((_, j) => (
 <td key={j} className="px-4 py-3">
 <div className="h-4 bg-gray-100 rounded animate-pulse" />
 </td>
 ))}
 </tr>
 ))
 : filtered.length === 0
 ? (
 <tr>
 <td colSpan={6} className="text-center py-16">
 <FileBarChart2 size={40} className="mx-auto text-gray-200 mb-3" />
 <p className="text-sm text-gray-400 font-medium">Chưa có báo cáo nào</p>
 <p className="text-xs text-gray-300 mt-1">Nhấn "Tạo báo cáo" để gửi báo cáo đầu tiên</p>
 </td>
 </tr>
 )
 : filtered.map((r, i) => (
 <tr key={r._id}
 className="border-b border-gray-100 hover:bg-gray-50 transition-all duration-150 cursor-pointer animate-slide-in-right"
 style={{ animationDelay: `${i * 40}ms` }}
 onClick={() => setViewItem(r)}>
 <td className="px-4 py-3">
 <p className="text-xs font-semibold text-gray-800 truncate">{r.tieu_de}</p>
 {r.phan_hoi && (
 <p className="text-[11px] text-indigo-600 mt-0.5 truncate">Có phản hồi từ admin</p>
 )}
 </td>
 <td className="px-4 py-3">{getBadge(LOAI_OPTS, r.loai)}</td>
 <td className="px-4 py-3">{getBadge(MUC_DO_OPTS, r.muc_do)}</td>
 <td className="px-4 py-3"><StatusBadge trang_thai={r.trang_thai} /></td>
 <td className="px-4 py-3 text-[11px] text-gray-500">{fmtDate(r.createdAt)}</td>
 <td className="px-4 py-3">
 <button className="text-[11px] text-indigo-600 hover:underline font-medium">
 Xem
 </button>
 </td>
 </tr>
 ))
 }
 </tbody>
 </table>
 </div>
 </div>
 )}
 </div>
 </main>

 {viewItem && <BaoCaoModal item={viewItem} onClose={() => setViewItem(null)} />}
 </div>
 )
}
