import { useState, useEffect, useCallback } from 'react'
import {
  Search, Plus, Edit2, Trash2, Eye, Star, FileText, CheckCircle, X,
  ChevronLeft, ChevronRight, Image, AlignLeft, Clock, MessageCircle,
  RefreshCw, AlertTriangle, BookOpen,
} from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import { usePosts } from '../../context/PostsContext'
import { postAPI } from '../../services/api'

const CATEGORIES = ['Công nghệ', 'Tin tức', 'Hướng dẫn', 'Đánh giá', 'Khuyến mãi', 'Sự kiện']
const PAGE_SIZE = 8

const CATE_COLORS = {
  'Công nghệ': 'bg-blue-100 text-blue-700',
  'Tin tức': 'bg-purple-100 text-purple-700',
  'Hướng dẫn': 'bg-green-100 text-green-700',
  'Đánh giá': 'bg-orange-100 text-orange-700',
  'Khuyến mãi': 'bg-red-100 text-red-700',
  'Sự kiện': 'bg-yellow-100 text-yellow-700',
}

function formatDate(str) {
  if (!str) return '—'
  const d = new Date(str)
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`
}

function formatDateTime(str) {
  if (!str) return '—'
  const d = new Date(str)
  return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')} ${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`
}

/* ─── Toast ─── */
function Toast({ message, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t) }, [onClose])
  const colors = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500'
  return (
    <div className={`fixed bottom-6 right-6 z-[9999] ${colors} text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 animate-slide-in-right`}>
      <CheckCircle size={16} />
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={14} /></button>
    </div>
  )
}

/* ─── Stat Card ─── */
function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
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

/* ─── Post Modal ─── */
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
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Tiêu đề *</label>
            <input value={form.title} onChange={e => set('title', e.target.value)} required
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
              placeholder="Nhập tiêu đề bài viết..." />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Tóm tắt *</label>
            <textarea value={form.excerpt} onChange={e => set('excerpt', e.target.value)} required rows={2}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 resize-none"
              placeholder="Mô tả ngắn về bài viết..." />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Nội dung *</label>
            <textarea value={form.content} onChange={e => set('content', e.target.value)} required rows={6}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 resize-none"
              placeholder="Nội dung chi tiết bài viết..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Danh mục</label>
              <select value={form.category} onChange={e => set('category', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 bg-white">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Thời gian đọc</label>
              <input value={form.readTime} onChange={e => set('readTime', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                placeholder="5 phút đọc" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">URL ảnh thumbnail</label>
            <input value={form.image} onChange={e => set('image', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
              placeholder="https://..." />
          </div>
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

/* ─── Delete Confirm ─── */
function DeleteConfirm({ title, onClose, onConfirm, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
      <div className="admin-card bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4">
        <div className="text-center">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 size={24} className="text-red-500" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 mb-1">Xác nhận xóa</h3>
          <p className="text-sm text-gray-500 mb-5">
            Bạn có chắc muốn xóa<br />
            <span className="font-medium text-gray-700">"{title}"</span>?
          </p>
          <div className="flex gap-2">
            <button onClick={onClose} className="flex-1 py-2 text-sm border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Hủy</button>
            <button onClick={onConfirm} disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium text-white bg-red-500 rounded-xl hover:bg-red-600 disabled:opacity-60 transition-colors">
              {loading ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />} Xóa
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Tab: Bài viết ─── */
function TabBaiViet({ posts, loading, onAdd, onEdit, onDelete }) {
  const [search, setSearch] = useState('')
  const [filterCate, setFilterCate] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [page, setPage] = useState(1)

  const filtered = posts.filter(p => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
    const matchCate = !filterCate || p.category === filterCate
    const matchStatus = !filterStatus || (filterStatus === 'published' ? p.published : !p.published)
    return matchSearch && matchCate && matchStatus
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const totalPosts = posts.length
  const published = posts.filter(p => p.published).length
  const drafts = posts.filter(p => !p.published).length
  const featured = posts.filter(p => p.featured).length
  const totalComments = posts.reduce((s, p) => s + (p.comments?.length || 0), 0)

  return (
    <>
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard icon={FileText} label="Tổng bài viết" value={totalPosts} color="text-blue-600" bg="bg-blue-50" />
        <StatCard icon={CheckCircle} label="Đã xuất bản" value={published} color="text-green-600" bg="bg-green-50" />
        <StatCard icon={AlignLeft} label="Bản nháp" value={drafts} color="text-gray-500" bg="bg-gray-100" />
        <StatCard icon={Star} label="Nổi bật" value={featured} color="text-yellow-500" bg="bg-yellow-50" />
        <StatCard icon={MessageCircle} label="Bình luận" value={totalComments} color="text-purple-600" bg="bg-purple-50" />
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
              <col style={{ width: '38%' }} />
              <col style={{ width: '13%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '12%' }} />
            </colgroup>
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Bài viết', 'Danh mục', 'Tương tác', 'Trạng thái', 'Ngày tạo', 'Thao tác'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">{h}</th>
                ))}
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
                <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">
                  <BookOpen size={40} className="mx-auto mb-2 opacity-20" />
                  Không có bài viết nào
                </td></tr>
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
                      <span>❤️ {(post.likes || []).length}</span>
                      <span>💬 {(post.comments || []).length}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {post.published
                      ? <span className="text-xs font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full">Xuất bản</span>
                      : <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">Bản nháp</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{formatDate(post.createdAt)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors" title="Xem">
                        <Eye size={15} className="text-gray-500 hover:text-blue-600" />
                      </button>
                      <button onClick={() => onEdit(post)} className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors" title="Sửa">
                        <Edit2 size={15} className="text-gray-500 hover:text-blue-600" />
                      </button>
                      <button onClick={() => onDelete(post)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors" title="Xóa">
                        <Trash2 size={15} className="text-gray-500 hover:text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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
    </>
  )
}

/* ─── Tab: Bình luận blog ─── */
function TabBinhLuan({ showToast, deleteCommentCtx, posts: contextPosts }) {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Aggregate comments from local posts (fallback / mock mode)
  const buildFromPosts = useCallback((postsList) => {
    const all = []
    for (const post of (postsList || [])) {
      for (const c of (post.comments || [])) {
        all.push({
          _id: c._id || String(Math.random()),
          postId: post._id,
          postTitle: post.title,
          userName: c.userName || c.user?.name || 'Ẩn danh',
          text: c.text,
          createdAt: c.createdAt,
        })
      }
    }
    return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [])

  const fetchComments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await postAPI.getAllComments()
      const data = res.data || []
      if (data.length > 0) {
        setComments(data)
      } else {
        // API trả về rỗng hoặc không có DB → dùng local posts
        setComments(buildFromPosts(contextPosts))
      }
    } catch {
      // Không có DB / lỗi mạng → fallback local posts
      setComments(buildFromPosts(contextPosts))
    } finally {
      setLoading(false)
    }
  }, [contextPosts, buildFromPosts])

  useEffect(() => { fetchComments() }, [fetchComments])

  // Khi posts thay đổi (sau khi xóa), đồng bộ lại nếu đang dùng local
  useEffect(() => {
    if (!loading) {
      // Nếu comment hiện tại có _id không phải objectId → đang dùng local
      const hasLocalIds = comments.some(c => !/^[a-f\d]{24}$/i.test(c._id))
      if (hasLocalIds || comments.length === 0) {
        setComments(buildFromPosts(contextPosts))
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextPosts])

  const filtered = comments.filter(c =>
    !search ||
    c.text?.toLowerCase().includes(search.toLowerCase()) ||
    c.userName?.toLowerCase().includes(search.toLowerCase()) ||
    c.postTitle?.toLowerCase().includes(search.toLowerCase())
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const today = new Date()
  const todayCount = comments.filter(c => {
    const d = new Date(c.createdAt)
    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear()
  }).length

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      // Thử xóa qua API (chỉ khi có DB)
      await postAPI.deleteComment(deleteTarget.postId, deleteTarget._id)
    } catch {
      // Không có DB hoặc lỗi mạng - vẫn tiếp tục xóa local
    } finally {
      // Luôn xóa khỏi context và UI
      deleteCommentCtx(deleteTarget.postId, deleteTarget._id)
      setComments(prev => prev.filter(c => c._id !== deleteTarget._id))
      showToast('Đã xóa bình luận!', 'success')
      setDeleteTarget(null)
      setDeleting(false)
    }
  }

  return (
    <>
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard icon={MessageCircle} label="Tổng bình luận" value={comments.length} color="text-purple-600" bg="bg-purple-50" />
        <StatCard icon={Clock} label="Hôm nay" value={todayCount} color="text-blue-600" bg="bg-blue-50" />
        <StatCard icon={BookOpen} label="Bài viết có BL" value={new Set(comments.map(c => c.postId)).size} color="text-orange-600" bg="bg-orange-50" />
      </div>

      {/* Toolbar */}
      <div className="admin-card bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-5 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400"
            placeholder="Tìm nội dung, tên người dùng, bài viết..." />
        </div>
        <button onClick={fetchComments}
          className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-xl text-xs text-gray-600 hover:bg-gray-50 transition-all">
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Làm mới
        </button>
      </div>

      {/* Table */}
      <div className="admin-card bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <colgroup>
              <col style={{ width: '15%' }} />
              <col style={{ width: '35%' }} />
              <col style={{ width: '28%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '8%' }} />
            </colgroup>
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Người dùng', 'Nội dung', 'Bài viết', 'Thời gian', 'Xóa'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="px-4 py-4" colSpan={5}>
                      <div className="h-8 bg-gray-100 rounded-lg animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-16">
                  <MessageCircle size={40} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-sm text-gray-400 font-medium">Không có bình luận nào</p>
                  <p className="text-xs text-gray-300 mt-1">{search ? 'Thử tìm kiếm khác' : 'Bình luận sẽ hiện khi người dùng viết'}</p>
                </td></tr>
              ) : paginated.map((c, i) => (
                <tr key={c._id || i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors group">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                        {(c.userName || 'U')[0].toUpperCase()}
                      </div>
                      <span className="text-xs font-medium text-gray-700 truncate">{c.userName || 'Ẩn danh'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs text-gray-700 line-clamp-2 leading-relaxed">{c.text}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs text-blue-600 hover:underline truncate cursor-default" title={c.postTitle}>
                      {c.postTitle || '—'}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                    {formatDateTime(c.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setDeleteTarget(c)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                      title="Xóa bình luận"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-xs text-gray-500">
              {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length} bình luận
            </span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
                className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40 transition-colors">
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-7 h-7 text-xs rounded-lg font-medium transition-colors ${p === page ? 'bg-purple-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}>
                  {p}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
                className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40 transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {deleteTarget && (
        <DeleteConfirm
          title={`bình luận của ${deleteTarget.userName || 'người dùng'}`}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          loading={deleting}
        />
      )}
    </>
  )
}

/* ─── Main Page ─── */
export default function AdminNoiDung() {
  const { posts, loading, addPost, updatePost, deletePost, deleteComment } = usePosts()
  const [activeTab, setActiveTab] = useState('posts') // 'posts' | 'comments'
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ message: msg, type })
  }, [])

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

  async function handleDeletePost() {
    setDeleting(true)
    try {
      deletePost(deleteTarget._id)
      showToast('Đã xóa bài viết!', 'error')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const totalComments = posts.reduce((s, p) => s + (p.comments?.length || 0), 0)

  return (
    <div className="admin-layout flex h-screen bg-gray-50 overflow-hidden transition-colors duration-200">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar />
        <main className="flex-1 overflow-y-auto p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Nội dung</h1>
              <p className="text-sm text-gray-500 mt-0.5">Quản lý bài viết, blog và bình luận</p>
            </div>
            {activeTab === 'posts' && (
              <button onClick={() => setModal({ mode: 'add', post: null })}
                className="flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-xl shadow hover:opacity-90 transition-all"
                style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
                <Plus size={16} />Thêm bài viết
              </button>
            )}
          </div>

          {/* Tab Switcher */}
          <div className="flex gap-1 mb-6 bg-gray-100 rounded-xl p-1 w-fit">
            <button
              onClick={() => setActiveTab('posts')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                ${activeTab === 'posts' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <FileText size={15} /> Bài viết
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === 'posts' ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-500'}`}>
                {posts.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('comments')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                ${activeTab === 'comments' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <MessageCircle size={15} /> Bình luận
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === 'comments' ? 'bg-purple-100 text-purple-600' : 'bg-gray-200 text-gray-500'}`}>
                {totalComments}
              </span>
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'posts' ? (
            <TabBaiViet
              posts={posts}
              loading={loading}
              onAdd={() => setModal({ mode: 'add', post: null })}
              onEdit={(post) => setModal({ mode: 'edit', post })}
              onDelete={(post) => setDeleteTarget(post)}
            />
          ) : (
            <TabBinhLuan
              showToast={showToast}
              deleteCommentCtx={deleteComment}
              posts={posts}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      {modal && <PostModal post={modal.post} onClose={() => setModal(null)} onSave={handleSave} />}
      {deleteTarget && (
        <DeleteConfirm
          title={deleteTarget.title}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeletePost}
          loading={deleting}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
