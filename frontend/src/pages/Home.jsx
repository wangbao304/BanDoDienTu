import { useEffect, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import FeaturedProduct from '../components/FeaturedPost'
import ProductCard from '../components/PostCard'
import NewProducts from '../components/RecentPosts'
import Sidebar from '../components/Sidebar'
import Footer from '../components/Footer'
import { sanPhamAPI, danhMucAPI } from '../services/api'

export default function Home() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      sanPhamAPI.getAll({ trang_thai: true }),
      danhMucAPI.getAll(),
    ]).then(([spRes, dmRes]) => {
      setProducts(Array.isArray(spRes.data) ? spRes.data : [])
      setCategories(Array.isArray(dmRes.data) ? dmRes.data : [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const featuredProduct = products.find((p) => p.so_luong_ton > 0) || products[0]
  const mainProducts = products.filter((p) => p._id !== featuredProduct?._id).slice(0, 4)
  const newProducts = products.slice(0, 6)

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-cyan-50 overflow-x-hidden">
      
      <Hero />

      {loading ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 mb-12 sm:mb-20">
          <div className="grid gap-4 sm:gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-28 sm:h-40 animate-pulse shadow-lg"></div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {featuredProduct && <FeaturedProduct product={featuredProduct} />}

          <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 mb-12 sm:mb-20 w-full overflow-hidden">
            <div className="grid lg:grid-cols-3 gap-6 sm:gap-12 min-w-0">
              {/* Products Grid */}
              <div className="lg:col-span-2 min-w-0 flex flex-col">
                <div className="flex flex-wrap items-center justify-between mb-5 sm:mb-8 gap-3">
                  <h2 className="text-xl sm:text-3xl font-bold text-gray-900">Sản phẩm nổi bật</h2>
                  <Link
                    to="/san-pham"
                    className="text-orange-600 hover:text-orange-700 font-medium flex items-center space-x-1 text-sm sm:text-base whitespace-nowrap"
                  >
                    <span>Xem tất cả</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

                {mainProducts.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 sm:p-12 shadow-lg text-center text-gray-500">
                    <p className="text-lg font-medium mb-2">Chưa có sản phẩm</p>
                    <p className="text-sm">Hãy thêm sản phẩm qua API để bắt đầu.</p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:gap-8">
                    {mainProducts.map((product, index) => (
                      <ProductCard key={product._id} product={product} index={index} />
                    ))}
                  </div>
                )}

                <NewProducts products={newProducts} />
              </div>

              {/* Sidebar ẩn trên mobile */}
              <div className="hidden lg:block">
                <Sidebar categories={categories} />
              </div>
            </div>
          </section>
        </>
      )}

      <Footer />
    </div>
  )
}
