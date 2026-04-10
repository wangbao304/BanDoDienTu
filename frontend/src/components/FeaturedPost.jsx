import { ShoppingCart, Star, Tag, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

export default function FeaturedProduct({ product }) {
  const { themVaoGio } = useCart()

  if (!product) return null

  const discount = product.gia_goc
    ? Math.round(((product.gia_goc - product.gia_ban) / product.gia_goc) * 100)
    : 0

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 mb-12 sm:mb-20">
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500 animate-scale-in hover:scale-[1.01]">
        <div className="grid lg:grid-cols-2">
          {/* Image */}
          <div className="relative h-56 sm:h-64 lg:h-auto overflow-hidden bg-gradient-to-br from-orange-200 to-cyan-200">
            {product.hinh_anh ? (
              <img
                src={product.hinh_anh}
                alt={product.ten_san_pham}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 bg-white/20 rounded-full backdrop-blur-sm flex items-center justify-center">
                  <ShoppingCart className="w-12 h-12 text-white/60" />
                </div>
              </div>
            )}
            <div className="absolute top-4 left-4 px-3 py-1 bg-orange-500 text-white text-sm font-medium rounded-full">
              Nổi bật
            </div>
            {discount > 0 && (
              <div className="absolute top-4 right-4 px-3 py-1 bg-red-500 text-white text-sm font-bold rounded-full">
                -{discount}%
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-5 sm:p-8 lg:p-12 flex flex-col justify-center">
            <div className="flex items-center space-x-3 mb-3 sm:mb-4">
              <span className="px-3 py-1 bg-orange-100 text-orange-700 text-sm font-medium rounded-lg flex items-center space-x-1">
                <Tag className="w-3 h-3" />
                <span>{product.danh_muc_id?.ten_danh_muc || 'Linh kiện'}</span>
              </span>
              <span className="text-sm text-gray-500 font-mono">#{product.ma_san_pham}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 leading-tight">
              {product.ten_san_pham}
            </h2>

            <p className="text-base text-gray-600 mb-4 sm:mb-6 leading-relaxed line-clamp-3">
              {product.mo_ta || 'Linh kiện điện tử chất lượng cao, chính hãng.'}
            </p>

            <div className="flex items-center space-x-1 mb-4 sm:mb-6">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-4 h-4 fill-orange-400 text-orange-400" />
              ))}
              <span className="text-sm text-gray-500 ml-2">Sản phẩm nổi bật</span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-orange-600">{formatPrice(product.gia_ban)}</p>
                {product.gia_goc && (
                  <p className="text-sm text-gray-400 line-through">{formatPrice(product.gia_goc)}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => themVaoGio(product)}
                  className="flex-1 sm:flex-none px-4 py-2.5 border-2 border-orange-500 text-orange-600 font-medium rounded-full hover:bg-orange-50 transition-all flex items-center justify-center space-x-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Thêm giỏ</span>
                </button>
                <Link
                  to={`/san-pham/${product._id}`}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-medium rounded-full hover:from-orange-600 hover:to-cyan-600 transition-all transform hover:scale-105 flex items-center justify-center space-x-2"
                >
                  <span>Xem chi tiết</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
