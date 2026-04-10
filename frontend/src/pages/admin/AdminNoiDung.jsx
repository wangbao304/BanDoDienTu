import { useState } from 'react'
import { Search, Plus, Edit2, Trash2, Eye, Star, FileText, CheckCircle, X, ChevronLeft, ChevronRight, Image, AlignLeft, Clock } from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import { usePosts } from '../../context/PostsContext'

const CATEGORIES = ['Công nghệ', 'Tin tức', 'Hướng dẫn', 'Đánh giá', 'Khuyến mãi', 'Sự kiện']

const PAGE_SIZE = 6

const CATE_COLORS = {
 'Công nghệ': 'bg-blue-100 text-blue-700',
 'Tin tức': 'bg-purple-100 text-purple-700',
 'Hướng dẫn': 'bg-green-100 text-green-700',
 'Đánh giá': 'bg-orange-100 text-orange-700',
 'Khuyến mãi': 'bg-red-100 text-red-700',
 'Sự kiện': 'bg-yellow-100 text-yellow-700',
}

function Toast({ message, type }) {
 if (!message) return null
 const colors = type === 'success' ? 'bg-green-500' : 'bg-red-500'
 return (
 <div className={`fixed top-5 right-5 z-[9999] ${colors} text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 animate-slide-in-right`}>
 <CheckCircle size={16} />
 <span className="text-sm font-medium">{message}</span>
 </div>
 )
}

function StatCard({ icon: Icon, label, value, color, bg }) {
 return (
 <div className={`bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow`}>
 <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
 <Icon size={22} className={color} />
 </div>
 <div>
 <div className="text-2xl font-bold text-gray-900">{value}</div>
 <div className="text-xs text-gray-500 mt-0.5">{label}</div>
 </div>
 </div>
 )
}

function PostModal({ post, onClose, onSave }) {
 const isEdit = !!post?._id
 const [form, setForm] = useState(post ? {
 title: post.title || '',
 excerpt: post.excerpt || '',
 content: post.content || '',
 category: post.category || CATEGORIES[0],
 image: post.image || '',
 readTime: post.readTime || '5 phút đọc',
 featured: post.featured || false,
 published: post.published !== undefined ? post.published : true,
 } : {
 title: '', excerpt: '', content: '', category: CATEGORIES[0],
 image: '', readTime: '5 phút đọc', featured: false, published: true,
 })

 const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

 function handleSubmit(e) {
 e.preventDefault()
 if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) return
 onSave({ ...post, ...form })
 }

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
 <div className="admin-card bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
 <div className="flex items-center justify-between p-6 border-b">
 <h2 className="text-lg font-semibold text-gray-900">{isEdit ? 'Sửa bài viết' : 'Thêm bài viết mới'}</h2>
 <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><X size={18} /></button>
 </div>
 <form onSubmit={handleSubmit} className="p-6 space-y-4">
 {/* Tiêu đề */}
 <div>
 <label className="text-xs font-medium text-gray-600 mb-1 block">Tiêu đề *</label>
 <input value={form.title} onChange={e => set('title', e.target.value)} required
 className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
 placeholder="Nhập tiêu đề bài viết..." />
 </div>

 {/* Tóm tắt */}
 <div>
 <label className="text-xs font-medium text-gray-600 mb-1 block">Tóm tắt *</label>
 <textarea value={form.excerpt} onChange={e => set('excerpt', e.target.value)} required rows={2}
 className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 resize-none"
 placeholder="Mô tả ngắn về bài viết..." />
 </div>

 {/* Nội dung */}
 <div>
 <label className="text-xs font-medium text-gray-600 mb-1 block">Nội dung *</label>
 <textarea value={form.content} onChange={e => set('content', e.target.value)} required rows={6}
 className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 resize-none"
 placeholder="Nội dung chi tiết bài viết..." />
 </div>

 <div className="grid grid-cols-2 gap-4">
 {/* Danh mục */}
 <div>
 <label className="text-xs font-medium text-gray-600 mb-1 block">Danh mục</label>
 <select value={form.category} onChange={e => set('category', e.target.value)}
 className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 bg-white">
 {CATEGORIES.map(c => <option key={c}>{c}</option>)}
 </select>
 </div>
 {/* Thời gian đọc */}
 <div>
 <label className="text-xs font-medium text-gray-600 mb-1 block">Thời gian đọc</label>
 <input value={form.readTime} onChange={e => set('readTime', e.target.value)}
 className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
 placeholder="5 phút đọc" />
 </div>
 </div>

 {/* Ảnh thumbnail */}
 <div>
 <label className="text-xs font-medium text-gray-600 mb-1 block">URL ảnh thumbnail</label>
 <input value={form.image} onChange={e => set('image', e.target.value)}
 className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
 placeholder="https://..." />
 </div>

 {/* Toggles */}
 <div className="flex gap-4">
 <label className="flex items-center gap-2 cursor-pointer">
 <div onClick={() => set('featured', !form.featured)}
 className={`w-10 h-5 rounded-full transition-colors relative ${form.featured ? 'bg-yellow-400' : 'bg-gray-200'}`}>
 <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.featured ? 'translate-x-5' : ''}`} />
 </div>
 <span className="text-sm text-gray-700">Nổi bật</span>
 </label>
 <label className="flex items-center gap-2 cursor-pointer">
 <div onClick={() => set('published', !form.published)}
 className={`w-10 h-5 rounded-full transition-colors relative ${form.published ? 'bg-green-500' : 'bg-gray-200'}`}>
 <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.published ? 'translate-x-5' : ''}`} />
 </div>
 <span className="text-sm text-gray-700">Đã xuất bản</span>
 </label>
 </div>

 <div className="flex justify-end gap-2 pt-2">
 <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Hủy</button>
 <button type="submit" className="px-5 py-2 text-sm font-medium text-white rounded-xl transition-all hover:opacity-90"
 style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
 {isEdit ? 'Lưu thay đổi' : 'Thêm bài viết'}
 </button>
 </div>
 </form>
 </div>
 </div>
 )
}

function DeleteConfirm({ post, onClose, onConfirm }) {
 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
 <div className="admin-card bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4">
 <div className="text-center">
 <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
 <Trash2 size={24} className="text-red-500" />
 </div>
 <h3 className="text-base font-semibold text-gray-900 mb-1">Xóa bài viết?</h3>
 <p className="text-sm text-gray-500 mb-5">Bài viết "<span className="font-medium text-gray-700">{post?.title}</span>" sẽ bị xóa vĩnh viễn.</p>
 <div className="flex gap-2">
 <button onClick={onClose} className="flex-1 py-2 text-sm border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Hủy</button>
 <button onClick={onConfirm} className="flex-1 py-2 text-sm font-medium text-white bg-red-500 rounded-xl hover:bg-red-600 transition-colors">Xóa</button>
 </div>
 </div>
 </div>
 </div>
 )
}

export default function AdminNoiDung() {
 const { posts, loading, addPost, updatePost, deletePost } = usePosts()
 const [search, setSearch] = useState('')
 const [filterCate, setFilterCate] = useState('')
 const [filterStatus, setFilterStatus] = useState('')
 const [page, setPage] = useState(1)
 const [modal, setModal] = useState(null)
 const [deleteTarget, setDeleteTarget] = useState(null)
 const [toast, setToast] = useState(null)

 const showToast = (msg, type = 'success') => {
 setToast({ message: msg, type })
 setTimeout(() => setToast(null), 3000)
 }

 // Filters
 const filtered = posts.filter(p => {
 const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
 const matchCate = !filterCate || p.category === filterCate
 const matchStatus = !filterStatus || (filterStatus === 'published' ? p.published : !p.published)
 return matchSearch && matchCate && matchStatus
 })

 const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
 const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

 // Stats
 const totalPosts = posts.length
 const published = posts.filter(p => p.published).length
 const drafts = posts.filter(p => !p.published).length
 const featured = posts.filter(p => p.featured).length

 function handleSave(data) {
 if (data._id && posts.find(p => p._id === data._id)) {
 updatePost(data._id, data)
 showToast('Đã cập nhật bài viết!')
 } else {
 addPost(data)
 showToast('Đã thêm bài viết mới!')
 }
 setModal(null)
 }

 function handleDelete() {
 deletePost(deleteTarget._id)
 showToast('Đã xóa bài viết!', 'error')
 setDeleteTarget(null)
 }

 function formatDate(str) {
 const d = new Date(str)
 return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`
 }

 return (
 <div className="admin-layout flex h-screen bg-gray-50 overflow-hidden transition-colors duration-200">
 <AdminSidebar />
 <div className="flex-1 flex flex-col min-w-0">
 <AdminTopbar />
 <main className="flex-1 overflow-y-auto p-6">
 {toast && <Toast {...toast} />}

 {/* Header */}
 <div className="flex items-center justify-between mb-6">
 <div>
 <h1 className="text-xl font-bold text-gray-900">Nội dung</h1>
 <p className="text-sm text-gray-500 mt-0.5">Quản lý bài viết, blog và tin tức</p>
 </div>
 <button onClick={() => setModal({ mode: 'add', post: null })}
 className="flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-xl shadow hover:opacity-90 transition-all"
 style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
 <Plus size={16} />Thêm bài viết
 </button>
 </div>

 {/* Stat Cards */}
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
 <StatCard icon={FileText} label="Tổng bài viết" value={totalPosts} color="text-blue-600" bg="bg-blue-50" />
 <StatCard icon={CheckCircle} label="Đã xuất bản" value={published} color="text-green-600" bg="bg-green-50" />
 <StatCard icon={AlignLeft} label="Bản nháp" value={drafts} color="text-gray-500" bg="bg-gray-100" />
 <StatCard icon={Star} label="Nổi bật" value={featured} color="text-yellow-500" bg="bg-yellow-50" />
 </div>

 {/* Filters */}
 <div className="admin-card bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-5 flex flex-wrap gap-3">
 <div className="relative flex-1 min-w-[200px]">
 <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
 <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
 className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400"
 placeholder="Tìm bài viết..." />
 </div>
 <select value={filterCate} onChange={e => { setFilterCate(e.target.value); setPage(1) }}
 className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 focus:outline-none bg-white">
 <option value="">Tất cả danh mục</option>
 {CATEGORIES.map(c => <option key={c}>{c}</option>)}
 </select>
 <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
 className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 focus:outline-none bg-white">
 <option value="">Tất cả trạng thái</option>
 <option value="published">Đã xuất bản</option>
 <option value="draft">Bản nháp</option>
 </select>
 </div>

 {/* Table */}
 <div className="admin-card bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
 <div className="overflow-x-auto">
 <table className="w-full table-fixed">
 <colgroup>
 <col style={{ width: '42%' }} /> {/* Bài viết */}
 <col style={{ width: '14%' }} /> {/* Danh mục */}
 <col style={{ width: '12%' }} /> {/* Tương tác */}
 <col style={{ width: '13%' }} /> {/* Trạng thái */}
 <col style={{ width: '11%' }} /> {/* Ngày tạo */}
 <col style={{ width: '8%' }} /> {/* Thao tác */}
 </colgroup>
 <thead>
 <tr className="border-b border-gray-100 bg-gray-50">
 <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Bài viết</th>
 <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">Danh mục</th>
 <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">Tương tác</th>
 <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">Trạng thái</th>
 <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">Ngày tạo</th>
 <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Thao tác</th>
 </tr>
 </thead>
 <tbody>
 {loading ? (
 Array.from({ length: 5 }).map((_, i) => (
 <tr key={i} className="border-b border-gray-50">
 <td className="px-5 py-4" colSpan={6}>
 <div className="h-10 bg-gray-100 rounded-lg animate-pulse" />
 </td>
 </tr>
 ))
 ) : paginated.length === 0 ? (
 <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">Không có bài viết nào</td></tr>
 ) : paginated.map(post => (
 <tr key={post._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors group">
 <td className="px-5 py-3">
 <div className="flex items-center gap-3">
 <div className="w-14 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
 {post.image
 ? <img src={post.image} alt="" className="w-full h-full object-cover" />
 : <div className="w-full h-full flex items-center justify-center"><Image size={16} className="text-gray-300" /></div>}
 </div>
 <div className="min-w-0 overflow-hidden">
 <div className="flex items-center gap-1.5">
 <span className="text-sm font-medium text-gray-900 truncate">{post.title}</span>
 {post.featured && <Star size={12} className="text-yellow-400 fill-yellow-400 flex-shrink-0" />}
 </div>
 <div className="flex items-center gap-2 mt-0.5">
 <span className="text-xs text-gray-400">{post.author?.name}</span>
 <span className="text-gray-300">·</span>
 <Clock size={10} className="text-gray-400" />
 <span className="text-xs text-gray-400">{post.readTime}</span>
 </div>
 </div>
 </div>
 </td>
 <td className="px-4 py-3">
 <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${CATE_COLORS[post.category] || 'bg-gray-100 text-gray-600'}`}>
 {post.category}
 </span>
 </td>
 <td className="px-4 py-3">
 <div className="flex items-center gap-3 text-xs text-gray-500">
 <span>❤️ {post.likes?.length || 0}</span>
 <span>💬 {post.comments?.length || 0}</span>
 </div>
 </td>
 <td className="px-4 py-3">
 {post.published
 ? <span className="text-xs font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full">Xuất bản</span>
 : <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">Bản nháp</span>}
 </td>
 <td className="px-4 py-3 text-sm text-gray-500">{formatDate(post.createdAt)}</td>
 <td className="px-5 py-3">
 <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
 <button className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors" title="Xem">
 <Eye size={15} className="text-gray-500 hover:text-blue-600" />
 </button>
 <button onClick={() => setModal({ mode: 'edit', post })}
 className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors" title="Sửa">
 <Edit2 size={15} className="text-gray-500 hover:text-blue-600" />
 </button>
 <button onClick={() => setDeleteTarget(post)}
 className="p-1.5 hover:bg-red-50 rounded-lg transition-colors" title="Xóa">
 <Trash2 size={15} className="text-gray-500 hover:text-red-500" />
 </button>
 </div>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>

 {/* Pagination */}
 {totalPages > 1 && (
 <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
 <span className="text-xs text-gray-500">
 {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length} bài viết
 </span>
 <div className="flex items-center gap-1">
 <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
 className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40 transition-colors">
 <ChevronLeft size={16} />
 </button>
 {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
 <button key={p} onClick={() => setPage(p)}
 className={`w-7 h-7 text-xs rounded-lg font-medium transition-colors ${p === page ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}>
 {p}
 </button>
 ))}
 <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
 className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40 transition-colors">
 <ChevronRight size={16} />
 </button>
 </div>
 </div>
 )}
 </div>
 </main>
 </div>

 {modal && <PostModal post={modal.post} onClose={() => setModal(null)} onSave={handleSave} />}
 {deleteTarget && <DeleteConfirm post={deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} />}
 </div>
 )
}
