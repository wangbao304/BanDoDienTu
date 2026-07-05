import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Search, SlidersHorizontal, Package, Grid3x3, LayoutList, ChevronRight, Cpu, Wifi, Zap, Circle, Monitor, Battery, Settings, Wrench, X } from 'lucide-react'
import Footer from '../components/Footer'
import ProductCard from '../components/PostCard'
import { sanPhamAPI, danhMucAPI } from '../services/api'

const dotColors = [
  'bg-orange-400', 'bg-blue-400', 'bg-green-400', 'bg-purple-400',
  'bg-pink-400', 'bg-yellow-400', 'bg-cyan-400', 'bg-red-400',
]

const gradients = [
  'from-orange-400 to-red-400',
  'from-blue-400 to-cyan-400',
  'from-green-400 to-teal-400',
  'from-purple-400 to-pink-400',
  'from-yellow-400 to-orange-400',
  'from-cyan-400 to-blue-400',
  'from-pink-400 to-rose-400',
  'from-teal-400 to-green-400',
]

// Icon tương ứng với danh mục
const catIcons = [Cpu, Zap, Wifi, Circle, Monitor, Battery, Settings, Wrench]

// ─── VIEW: DANH MỤC GRID ───────────────────────────────────────────────────
function CategoriesView({ categories, allProducts, loading }) {
  const navigate = useNavigate()

  // Đếm số sản phẩm theo danh mục
  const countMap = allProducts.reduce((acc, sp) => {
    const id = sp.danh_muc_id?._id || sp.danh_muc_id
    if (id) acc[id] = (acc[id] || 0) + 1
    return acc
  }, {})

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[1,2,3,4,5,6,7,8].map(i => (
          <div key={i} className="bg-white rounded-2xl h-48 animate-pulse shadow-lg" />
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-5 sm:mb-8">
        <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-2">Danh mục sản phẩm</h1>
        <p className="text-gray-600 text-sm sm:text-base">Chọn danh mục để xem các linh kiện phù hợp</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
        {/* Card "Tất cả" */}
        <button
          onClick={() => navigate('/san-pham')}
          className="bg-gradient-to-br from-gray-700 to-gray-900 rounded-2xl p-4 sm:p-6 text-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.03] group text-left animate-slide-up"
          style={{ animationDelay: '0s' }}
        >
          <div className="w-9 h-9 sm:w-12 sm:h-12 bg-white/20 rounded-xl flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
            <Grid3x3 className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
          <h3 className="text-sm sm:text-lg font-bold mb-1">Tất cả sản phẩm</h3>
          <p className="text-white/70 text-xs mb-2 sm:mb-3 hidden sm:block">Xem toàn bộ linh kiện</p>
          <div className="flex items-center justify-between">
            <span className="text-white/80 text-xs sm:text-sm font-medium">{allProducts.length} sản phẩm</span>
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        {categories.map((cat, idx) => {
          const Icon = catIcons[idx % catIcons.length]
          const count = countMap[cat._id] || 0
          const gradient = gradients[idx % gradients.length]

          return (
            <button
              key={cat._id}
              onClick={() => navigate(`/san-pham?danh_muc=${cat._id}`)}
              className={`bg-gradient-to-br ${gradient} rounded-2xl p-4 sm:p-6 text-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.03] group text-left animate-slide-up`}
              style={{ animationDelay: `${(idx + 1) * 0.07}s` }}
            >
              <div className="w-9 h-9 sm:w-12 sm:h-12 bg-white/20 rounded-xl flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                <Icon className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-sm sm:text-lg font-bold mb-1 line-clamp-1">{cat.ten_danh_muc}</h3>
              <p className="text-white/80 text-xs mb-2 sm:mb-3 line-clamp-2 leading-relaxed hidden sm:block">
                {cat.mo_ta || 'Linh kiện điện tử chất lượng cao'}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-white/80 text-xs sm:text-sm font-medium">{count} sản phẩm</span>
                <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ─── VIEW: DANH SÁCH SẢN PHẨM ─────────────────────────────────────────────
function ProductsView({ products, categories, loading, searchParams, setSearchParams }) {
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [selectedCat, setSelectedCat] = useState(searchParams.get('danh_muc') || '')
  const [sortBy, setSortBy] = useState('newest')
  const [filterOpen, setFilterOpen] = useState(false)
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    const params = {}
    if (search) params.search = search
    if (selectedCat) params.danh_muc = selectedCat
    setSearchParams(params)
  }

  const handleCatFilter = (catId) => {
    const newCat = selectedCat === catId ? '' : catId
    setSelectedCat(newCat)
    const params = {}
    if (search) params.search = search
    if (newCat) params.danh_muc = newCat
    setSearchParams(params)
  }

  const sorted = [...products].sort((a, b) => {
    if (sortBy === 'price-asc') return a.gia_ban - b.gia_ban
    if (sortBy === 'price-desc') return b.gia_ban - a.gia_ban
    return 0
  })

  const selectedCatName = categories.find(c => c._id === selectedCat)?.ten_danh_muc

  // Nội dung filter — dùng chung cho sidebar desktop và drawer mobile
  const FilterContent = () => (
    <div className="space-y-5">
      {/* Search */}
      <div className="bg-white rounded-2xl p-5 shadow-lg">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
          <Search className="w-4 h-4 text-orange-500" />
          <span>Tìm kiếm</span>
        </h3>
        <form onSubmit={handleSearch}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tên sản phẩm, mã SKU..."
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-orange-400"
          />
          <button type="submit" className="mt-2 w-full py-2 bg-gradient-to-r from-orange-500 to-cyan-500 text-white text-sm font-medium rounded-lg">
            Tìm
          </button>
        </form>
      </div>

      {/* Danh mục */}
      <div className="bg-white rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
            <Package className="w-4 h-4 text-orange-500" />
            <span>Danh mục</span>
          </h3>
          <button onClick={() => navigate('/san-pham?view=danh-muc')} className="text-xs text-orange-600 hover:text-orange-700 font-medium">
            Xem grid
          </button>
        </div>
        <div className="space-y-1">
          <button
            onClick={() => { handleCatFilter(''); setFilterOpen(false) }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!selectedCat ? 'bg-orange-100 text-orange-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            Tất cả
          </button>
          {categories.map((cat, idx) => (
            <button
              key={cat._id}
              onClick={() => { handleCatFilter(cat._id); setFilterOpen(false) }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center space-x-2 ${selectedCat === cat._id ? 'bg-orange-100 text-orange-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColors[idx % dotColors.length]}`} />
              <span className="truncate">{cat.ten_danh_muc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sắp xếp */}
      <div className="bg-white rounded-2xl p-5 shadow-lg">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
          <SlidersHorizontal className="w-4 h-4 text-orange-500" />
          <span>Sắp xếp</span>
        </h3>
        <div className="space-y-1">
          {[
            { value: 'newest', label: 'Mới nhất' },
            { value: 'price-asc', label: 'Giá tăng dần' },
            { value: 'price-desc', label: 'Giá giảm dần' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSortBy(opt.value)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${sortBy === opt.value ? 'bg-orange-100 text-orange-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div>
      {/* Mobile filter drawer overlay */}
      {filterOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setFilterOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 max-w-[85vw] bg-gray-50 overflow-y-auto p-4 animate-slide-in-right">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-900 text-lg">Bộ lọc</h2>
              <button onClick={() => setFilterOpen(false)} className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterContent />
          </div>
        </div>
      )}

      {/* Breadcrumb + title */}
      <div className="mb-5 sm:mb-8">
        <div className="flex items-center space-x-2 text-sm text-gray-500 mb-3">
          <button onClick={() => navigate('/san-pham?view=danh-muc')} className="hover:text-orange-600 transition-colors">
            Danh mục
          </button>
          {selectedCatName && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-gray-900 font-medium">{selectedCatName}</span>
            </>
          )}
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-2">
          {selectedCatName || (searchParams.get('search') ? 'Kết quả tìm kiếm' : 'Tất cả sản phẩm')}
        </h1>
        <p className="text-gray-600 text-sm sm:text-base">
          {searchParams.get('search')
            ? `Từ khóa: "${searchParams.get('search')}"`
            : selectedCatName
            ? categories.find(c => c._id === selectedCat)?.mo_ta || ''
            : 'Toàn bộ linh kiện điện tử'}
        </p>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar lọc — chỉ desktop */}
        <aside className="hidden lg:block lg:col-span-1">
          <div className="sticky top-24">
            <FilterContent />
          </div>
        </aside>

        {/* Danh sách sản phẩm */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid gap-6">
              {[1,2,3,4].map(i => (
                <div key={i} className="bg-white rounded-2xl h-40 animate-pulse shadow-lg" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="bg-white rounded-2xl p-16 shadow-lg text-center">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-xl font-semibold text-gray-500 mb-2">Không tìm thấy sản phẩm</p>
              <p className="text-gray-400 text-sm">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.</p>
              <button
                onClick={() => setSearchParams({})}
                className="mt-6 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-cyan-500 text-white text-sm font-medium rounded-full"
              >
                Xem tất cả sản phẩm
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4 gap-2">
                <p className="text-sm text-gray-500 min-w-0">
                  Tìm thấy <span className="font-semibold text-gray-900">{sorted.length}</span> sản phẩm
                  {selectedCatName && <span className="text-orange-600 hidden sm:inline"> trong "{selectedCatName}"</span>}
                </p>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Nút filter — chỉ mobile */}
                  <button
                    onClick={() => setFilterOpen(true)}
                    className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:border-orange-400 hover:text-orange-600 transition-colors bg-white"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>Lọc</span>
                    {(selectedCat || search) && <span className="w-2 h-2 bg-orange-500 rounded-full" />}
                  </button>
                  <button
                    onClick={() => navigate('/san-pham?view=danh-muc')}
                    className="hidden sm:flex items-center space-x-1.5 text-sm text-gray-500 hover:text-orange-600 transition-colors"
                  >
                    <Grid3x3 className="w-4 h-4" />
                    <span>Theo danh mục</span>
                  </button>
                </div>
              </div>
              <div className="grid gap-6">
                {sorted.map((product, index) => (
                  <ProductCard key={product._id} product={product} index={index} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── PAGE WRAPPER ──────────────────────────────────────────────────────────
export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  const isDanhMucView = searchParams.get('view') === 'danh-muc'

  useEffect(() => {
    danhMucAPI.getAll().then((res) => setCategories(Array.isArray(res.data) ? res.data : [])).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = { trang_thai: true }
    if (searchParams.get('search')) params.search = searchParams.get('search')
    if (searchParams.get('danh_muc')) params.danh_muc = searchParams.get('danh_muc')

    sanPhamAPI.getAll(params)
      .then((res) => setProducts(Array.isArray(res.data) ? res.data : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [searchParams])

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-cyan-50">
      

      {/* Tab switcher */}
      <div className="border-b border-gray-100 bg-white/70 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex space-x-1 py-1">
            <button
              onClick={() => setSearchParams({})}
              className={`flex items-center space-x-2 px-5 py-3 text-sm font-medium rounded-t-xl border-b-2 transition-all ${
                !isDanhMucView
                  ? 'border-orange-500 text-orange-600 bg-orange-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <LayoutList className="w-4 h-4" />
              <span>Sản phẩm</span>
            </button>
            <button
              onClick={() => setSearchParams({ view: 'danh-muc' })}
              className={`flex items-center space-x-2 px-5 py-3 text-sm font-medium rounded-t-xl border-b-2 transition-all ${
                isDanhMucView
                  ? 'border-cyan-500 text-cyan-600 bg-cyan-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Grid3x3 className="w-4 h-4" />
              <span>Danh mục</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
        {isDanhMucView ? (
          <CategoriesView
            categories={categories}
            allProducts={products}
            loading={loading}
          />
        ) : (
          <ProductsView
            products={products}
            categories={categories}
            loading={loading}
            searchParams={searchParams}
            setSearchParams={setSearchParams}
          />
        )}
      </div>

      <Footer />
    </div>
  )
}
