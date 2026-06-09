import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Clock, Heart, MessageCircle, Star, ChevronLeft, ChevronRight, Tag, TrendingUp, BookOpen } from 'lucide-react'
import Footer from '../components/Footer'
import { usePosts } from '../context/PostsContext'

const CATE_COLORS = {
  'Công nghệ': 'bg-blue-100 text-blue-700',
  'Tin tức': 'bg-purple-100 text-purple-700',
  'Hướng dẫn': 'bg-green-100 text-green-700',
  'Đánh giá': 'bg-orange-100 text-orange-700',
  'Khuyến mãi': 'bg-red-100 text-red-700',
  'Sự kiện': 'bg-yellow-100 text-yellow-700',
}
const PAGE_SIZE = 6

function formatDate(str) {
  const d = new Date(str)
  return `${d.getDate()} tháng ${d.getMonth() + 1}, ${d.getFullYear()}`
}

function BlogCard({ post, index = 0, featured = false }) {
  if (featured) {
    return (
      <Link to={`/blog/${post._id}`}
        className="group relative rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 block"
        style={{ animationDelay: `${index * 0.1}s` }}>
        <div className="aspect-[16/7] relative">
          {post.image
            ? <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            : <div className="w-full h-full bg-gradient-to-br from-orange-100 to-cyan-100" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute top-4 left-4">
            <span className="bg-orange-500 text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
              <Star size={10} className="fill-white" /> Nổi bật
            </span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-white">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full mb-2 sm:mb-3 inline-block ${CATE_COLORS[post.category] || 'bg-gray-100 text-gray-600'}`}>{post.category}</span>
            <h2 className="text-lg sm:text-2xl font-bold leading-snug mb-1 sm:mb-2 group-hover:text-orange-300 transition-colors line-clamp-2">{post.title}</h2>
            <p className="text-xs sm:text-sm text-gray-300 line-clamp-2 mb-2 sm:mb-3 hidden sm:block">{post.excerpt}</p>
            <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-gray-300">
              <span>{post.author?.ho_ten || post.author?.name}</span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">{formatDate(post.createdAt)}</span>
              <span>·</span>
              <span className="flex items-center gap-1"><Clock size={11} />{post.readTime}</span>
              <span className="flex items-center gap-1 ml-auto"><Heart size={11} />{post.likes?.length || 0}</span>
              <span className="flex items-center gap-1"><MessageCircle size={11} />{post.comments?.length || 0}</span>
            </div>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link to={`/blog/${post._id}`}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group border border-gray-100 hover:scale-[1.02] flex flex-col animate-slide-up"
      style={{ animationDelay: `${index * 0.08}s` }}>
      {/* Ảnh */}
      <div className="aspect-[16/9] overflow-hidden relative bg-gradient-to-br from-gray-100 to-gray-200">
        {post.image
          ? <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center"><BookOpen size={40} className="text-gray-300" /></div>}
        {post.featured && (
          <span className="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Star size={8} className="fill-white" /> Nổi bật
          </span>
        )}
      </div>
      {/* Nội dung */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-3">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${CATE_COLORS[post.category] || 'bg-gray-100 text-gray-600'}`}>
            {post.category}
          </span>
          <span className="flex items-center gap-1 text-xs text-gray-400 ml-auto">
            <Clock size={11} />{post.readTime}
          </span>
        </div>
        <h3 className="font-bold text-gray-900 leading-snug mb-2 group-hover:text-orange-600 transition-colors line-clamp-2">
          {post.title}
        </h3>
        <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 flex-1">{post.excerpt}</p>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-full flex items-center justify-center text-white text-[10px] font-bold">
              {(post.author?.ho_ten || post.author?.name)?.[0] || 'A'}
            </div>
            <div>
              <div className="text-xs font-medium text-gray-700">{post.author?.ho_ten || post.author?.name || 'Admin'}</div>
              <div className="text-[11px] text-gray-400">{formatDate(post.createdAt)}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1"><Heart size={12} />{post.likes?.length || 0}</span>
            <span className="flex items-center gap-1"><MessageCircle size={12} />{post.comments?.length || 0}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default function Blog() {
  const { publishedPosts, loading } = usePosts()
  const [search, setSearch] = useState('')
  const [activeCate, setActiveCate] = useState('Tất cả')
  const [page, setPage] = useState(1)

  const filtered = publishedPosts.filter(p => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.excerpt?.toLowerCase().includes(search.toLowerCase())
    const matchCate = activeCate === 'Tất cả' || p.category === activeCate
    return matchSearch && matchCate
  })

  const featuredPosts = filtered.filter(p => p.featured).slice(0, 1)
  const restPosts = filtered.filter(p => !p.featured || filtered.filter(x => x.featured).indexOf(p) > 0)

  const totalPages = Math.ceil(restPosts.length / PAGE_SIZE)
  const paginatedRest = restPosts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const allCategories = ['Tất cả', ...Array.from(new Set(publishedPosts.map(p => p.category)))]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      

      {/* Hero */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #fff7ed 0%, #ecfeff 100%)' }}>
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-orange-200 rounded-full opacity-20 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-cyan-200 rounded-full opacity-20 blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-14 text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-orange-100 text-orange-700 rounded-full text-xs sm:text-sm font-medium mb-4">
            <BookOpen size={14} /> Blog & Tin tức
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 mb-3">
            Khám phá thế giới{' '}
            <span className="bg-gradient-to-r from-orange-500 to-cyan-500 bg-clip-text text-transparent">công nghệ</span>
          </h1>
          <p className="text-gray-500 text-sm sm:text-base max-w-xl mx-auto mb-6 sm:mb-8">
            Cập nhật tin tức, đánh giá sản phẩm, hướng dẫn kỹ thuật và nhiều bài viết hữu ích từ đội ngũ TechParts.
          </p>
          {/* Search */}
          <div className="max-w-md mx-auto relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 text-sm"
              placeholder="Tìm bài viết, chủ đề..." />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10 flex-1 w-full">
        {/* Category tabs */}
        <div className="flex gap-2 flex-wrap mb-8">
          {allCategories.map(cat => (
            <button key={cat} onClick={() => { setActiveCate(cat); setPage(1) }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCate === cat
                  ? 'bg-gradient-to-r from-orange-500 to-cyan-500 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300 hover:text-orange-600'
              }`}>
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
                <div className="aspect-[16/9] bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-gray-200 rounded w-1/3" />
                  <div className="h-5 bg-gray-200 rounded w-5/6" />
                  <div className="h-3 bg-gray-200 rounded" />
                  <div className="h-3 bg-gray-200 rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">Không tìm thấy bài viết nào</p>
            <p className="text-sm mt-1">Thử tìm kiếm từ khóa khác</p>
          </div>
        ) : (
          <>
            {/* Featured hero card */}
            {featuredPosts.length > 0 && !search && activeCate === 'Tất cả' && (
              <div className="mb-10 animate-slide-up">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp size={16} className="text-orange-500" />
                  <span className="text-sm font-semibold text-gray-700">Bài viết nổi bật</span>
                </div>
                <BlogCard post={featuredPosts[0]} featured />
              </div>
            )}

            {/* Grid */}
            {paginatedRest.length > 0 && (
              <>
                <div className="flex items-center gap-2 mb-5">
                  <Tag size={15} className="text-gray-500" />
                  <span className="text-sm font-semibold text-gray-700">
                    {activeCate === 'Tất cả' ? 'Tất cả bài viết' : activeCate}
                    <span className="ml-2 text-gray-400 font-normal">({restPosts.length})</span>
                  </span>
                </div>
                <div key={`${activeCate}-${page}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedRest.map((post, i) => (
                    <BlogCard key={post._id} post={post} index={i} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                      className="p-2 rounded-xl border border-gray-200 hover:bg-orange-50 hover:border-orange-300 disabled:opacity-40 transition-all">
                      <ChevronLeft size={18} />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                      <button key={p} onClick={() => setPage(p)}
                        className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                          p === page
                            ? 'bg-gradient-to-r from-orange-500 to-cyan-500 text-white shadow-md'
                            : 'border border-gray-200 hover:bg-orange-50 hover:border-orange-300 text-gray-600'
                        }`}>
                        {p}
                      </button>
                    ))}
                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                      className="p-2 rounded-xl border border-gray-200 hover:bg-orange-50 hover:border-orange-300 disabled:opacity-40 transition-all">
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  )
}
