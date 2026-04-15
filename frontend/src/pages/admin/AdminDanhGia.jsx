import { useEffect, useState, useCallback } from 'react'
import { Star, Reply, Trash2, Search, RefreshCw, Package, CheckCircle, XCircle, MessageSquare } from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import { adminAPI } from '../../services/api'

const fmt = (d) => new Date(d).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

function StarRow({ score }) {
 return (
 <div className="flex items-center gap-0.5">
 {[1,2,3,4,5].map((s) => (
 <Star key={s} className={`w-3.5 h-3.5 ${s <= score ? 'fill-orange-400 text-orange-400' : 'text-gray-200'}`} />
 ))}
 </div>
 )
}

export default function AdminDanhGia() {
 const [reviews, setReviews] = useState([])
 const [loading, setLoading] = useState(true)
 const [search, setSearch] = useState('')
 const [filterScore, setFilterScore] = useState('all')
 const [replyModal, setReplyModal] = useState(null) // review object
 const [replyText, setReplyText] = useState('')
 const [saving, setSaving] = useState(false)
 const [deleteId, setDeleteId] = useState(null)

 const load = useCallback(async () => {
 setLoading(true)
 try {
 const res = await adminAPI.get('/danh-gia')
 setReviews(Array.isArray(res.data) ? res.data : [])
 } catch { }
 setLoading(false)
 }, [])

 useEffect(() => { load() }, [load])

 const openReply = (r) => {
 setReplyModal(r)
 setReplyText(r.tra_loi || '')
 }

 const submitReply = async () => {
 if (!replyText.trim() || !replyModal) return
 setSaving(true)
 try {
 const res = await adminAPI.put(`/danh-gia/${replyModal._id}/tra-loi`, {
 tra_loi: replyText.trim(),
 nguoi_tra_loi: 'Admin',
 })
 setReviews((prev) => prev.map((r) => r._id === replyModal._id ? res.data : r))
 setReplyModal(null)
 } catch { }
 setSaving(false)
 }

 const handleDelete = async (id) => {
 try {
 await adminAPI.delete(`/danh-gia/${id}`)
 setReviews((prev) => prev.filter((r) => r._id !== id))
 } catch { }
 setDeleteId(null)
 }

 const filtered = reviews.filter((r) => {
 const q = search.toLowerCase()
 const matchSearch = !q
 || r.nguoi_dung_id?.ho_ten?.toLowerCase().includes(q)
 || r.san_pham_id?.ten_san_pham?.toLowerCase().includes(q)
 || r.noi_dung?.toLowerCase().includes(q)
 const matchScore = filterScore === 'all' || r.diem_danh_gia === Number(filterScore)
 return matchSearch && matchScore
 })

 const countByScore = (s) => reviews.filter((r) => r.diem_danh_gia === s).length
 const avgScore = reviews.length ? (reviews.reduce((a, r) => a + r.diem_danh_gia, 0) / reviews.length).toFixed(1) : '—'
 const withReply = reviews.filter((r) => r.tra_loi).length

 return (
 <div className="admin-layout flex h-screen bg-gray-50 overflow-hidden transition-colors duration-200">
 <AdminSidebar />
 <div className="flex-1 flex flex-col min-w-0">
 <AdminTopbar title="Đánh giá sản phẩm" />
 <div className="flex-1 overflow-y-auto p-6 space-y-5">

 {/* Stats */}
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
 {[
 { label: 'Tổng đánh giá', value: reviews.length, color: 'text-blue-600', bg: 'bg-blue-50' },
 { label: 'Điểm trung bình', value: avgScore, color: 'text-orange-600', bg: 'bg-orange-50' },
 { label: 'Đã trả lời', value: withReply, color: 'text-green-600', bg: 'bg-green-50' },
 { label: 'Chờ trả lời', value: reviews.length - withReply, color: 'text-red-500', bg: 'bg-red-50' },
 ].map((s) => (
 <div key={s.label} className={`${s.bg} rounded-xl p-4`}>
 <p className="text-xs text-gray-500 mb-1">{s.label}</p>
 <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
 </div>
 ))}
 </div>

 {/* Filters */}
 <div className="admin-card bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap gap-3 items-center">
 <div className="flex items-center gap-2 flex-1 min-w-[200px] border border-gray-200 rounded-lg px-3 py-2">
 <Search className="w-4 h-4 text-gray-400" />
 <input
 type="text"
 value={search}
 onChange={(e) => setSearch(e.target.value)}
 placeholder="Tìm theo tên, sản phẩm, nội dung..."
 className="flex-1 text-sm focus:outline-none bg-transparent"
 />
 </div>
 <div className="flex items-center gap-1.5 flex-wrap">
 {['all','5','4','3','2','1'].map((v) => (
 <button
 key={v}
 onClick={() => setFilterScore(v)}
 className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterScore === v ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
 >
 {v === 'all' ? 'Tất cả' : `${v}★ (${countByScore(Number(v))})`}
 </button>
 ))}
 </div>
 <button onClick={load} className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
 <RefreshCw className="w-4 h-4" />
 </button>
 </div>

 {/* Table */}
 <div className="admin-card bg-white rounded-xl border border-gray-200 overflow-hidden">
 {loading ? (
 <div className="p-8 text-center text-gray-400">Đang tải...</div>
 ) : filtered.length === 0 ? (
 <div className="p-12 text-center">
 <MessageSquare className="w-12 h-12 text-gray-200 mx-auto mb-3" />
 <p className="text-gray-400">Không có đánh giá nào</p>
 </div>
 ) : (
 <div className="divide-y divide-gray-100">
 {filtered.map((r) => (
 <div key={r._id} className="p-4 hover:bg-gray-50 transition-colors">
 <div className="flex gap-4">
 {/* Product image */}
 <div className="w-12 h-12 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden flex items-center justify-center">
 {r.san_pham_id?.hinh_anh
 ? <img src={r.san_pham_id.hinh_anh} alt="" className="w-full h-full object-cover" />
 : <Package className="w-5 h-5 text-gray-300" />
 }
 </div>

 <div className="flex-1 min-w-0">
 <div className="flex items-start justify-between gap-2 flex-wrap">
 <div>
 <p className="text-sm font-semibold text-gray-800 line-clamp-1">
 {r.san_pham_id?.ten_san_pham || 'Sản phẩm đã xóa'}
 </p>
 <div className="flex items-center gap-2 mt-0.5">
 <span className="text-xs text-gray-500">{r.nguoi_dung_id?.ho_ten || 'Khách hàng'}</span>
 <span className="text-gray-300">·</span>
 <StarRow score={r.diem_danh_gia} />
 <span className="text-gray-300">·</span>
 <span className="text-xs text-gray-400">{fmt(r.createdAt)}</span>
 </div>
 </div>
 <div className="flex items-center gap-1.5 flex-shrink-0">
 {r.tra_loi
 ? <span className="flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-600 text-xs rounded-full"><CheckCircle className="w-3 h-3"/>Đã trả lời</span>
 : <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-600 text-xs rounded-full"><XCircle className="w-3 h-3"/>Chờ trả lời</span>
 }
 <button
 onClick={() => openReply(r)}
 className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-100 transition-colors"
 >
 <Reply className="w-3.5 h-3.5" />
 {r.tra_loi ? 'Sửa' : 'Trả lời'}
 </button>
 <button
 onClick={() => setDeleteId(r._id)}
 className="flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-500 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors"
 >
 <Trash2 className="w-3.5 h-3.5" />
 Xóa
 </button>
 </div>
 </div>

 {r.noi_dung && (
 <p className="text-sm text-gray-600 mt-2 bg-gray-50 rounded-lg px-3 py-2">{r.noi_dung}</p>
 )}

 {r.tra_loi && (
 <div className="mt-2 ml-2 pl-3 border-l-2 border-blue-300 bg-blue-50 rounded-r-lg px-3 py-2">
 <div className="flex items-center gap-1 mb-0.5">
 <Reply className="w-3 h-3 text-blue-500" />
 <span className="text-xs font-semibold text-blue-600">{r.nguoi_tra_loi}</span>
 {r.thoi_gian_tra_loi && <span className="text-xs text-gray-400">· {fmt(r.thoi_gian_tra_loi)}</span>}
 </div>
 <p className="text-sm text-gray-700">{r.tra_loi}</p>
 </div>
 )}
 </div>
 </div>
 </div>
 ))}
 </div>
 )}
 </div>
 </div>
 </div>

 {/* Reply Modal */}
 {replyModal && (
 <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
 <div className="admin-card bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
 <h3 className="text-lg font-bold text-gray-900 mb-1">Trả lời đánh giá</h3>
 <p className="text-sm text-gray-500 mb-3">
 {replyModal.nguoi_dung_id?.ho_ten} · <StarRow score={replyModal.diem_danh_gia} />
 </p>
 {replyModal.noi_dung && (
 <p className="text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2 mb-4 italic">"{replyModal.noi_dung}"</p>
 )}
 <textarea
 value={replyText}
 onChange={(e) => setReplyText(e.target.value)}
 rows={4}
 placeholder="Nhập nội dung trả lời..."
 className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 resize-none mb-4"
 autoFocus
 />
 <div className="flex gap-2 justify-end">
 <button onClick={() => setReplyModal(null)} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">
 Hủy
 </button>
 <button
 onClick={submitReply}
 disabled={!replyText.trim() || saving}
 className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
 >
 {saving ? 'Đang lưu...' : 'Gửi trả lời'}
 </button>
 </div>
 </div>
 </div>
 )}

 {/* Delete Confirm */}
 {deleteId && (
 <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
 <div className="admin-card bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
 <Trash2 className="w-10 h-10 text-red-500 mx-auto mb-3" />
 <h3 className="text-base font-bold text-gray-900 mb-1">Xóa đánh giá này?</h3>
 <p className="text-sm text-gray-500 mb-5">Hành động này không thể hoàn tác.</p>
 <div className="flex gap-2 justify-center">
 <button onClick={() => setDeleteId(null)} className="px-5 py-2 rounded-lg text-sm text-gray-600 border border-gray-200 hover:bg-gray-50 transition-colors">
 Hủy
 </button>
 <button onClick={() => handleDelete(deleteId)} className="px-5 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors">
 Xóa
 </button>
 </div>
 </div>
 </div>
 )}
 </div>
 )
}
