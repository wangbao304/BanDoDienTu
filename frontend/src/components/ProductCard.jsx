import { ShoppingCart, Package, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

export default function ProductCard({ product, index = 0 }) {
  const { themVaoGio } = useCart()

  const discount = product.gia_goc
    ? Math.round(((product.gia_goc - product.gia_ban) / product.gia_goc) * 100)
    : 0

  return (
    <article
      className="w-full min-w-0 bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group animate-slide-up hover:scale-[1.01]"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="flex">
        {/* Ảnh — thu nhỏ trên mobile */}
        <div className="w-[84px] sm:w-44 flex-shrink-0 relative bg-primary-50 self-stretch flex items-center justify-center">
          {product.hinh_anh ? (
            <img
              src={product.hinh_anh}
              alt={product.ten_san_pham}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <Package className="w-8 h-8 sm:w-14 sm:h-14 text-primary-300" />
          )}

          {discount > 0 && (
            <span className="absolute top-2 left-2 px-1.5 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full shadow">
              -{discount}%
            </span>
          )}

          {product.so_luong_ton === 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white font-semibold text-xs sm:text-sm">Hết hàng</span>
            </div>
          )}
        </div>

        {/* Nội dung */}
        <div className="flex-1 min-w-0 p-2.5 sm:p-5 flex flex-col justify-between">
          {/* Top */}
          <div>
            <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-md whitespace-nowrap">
                {product.danh_muc_id?.ten_danh_muc || 'Linh kiện'}
              </span>
              <span className="text-xs text-gray-400 font-mono truncate hidden sm:inline">#{product.ma_san_pham}</span>
            </div>

            <Link to={`/san-pham/${product._id}`} className="block">
              <h3 className="text-sm font-bold text-gray-900 mb-1 leading-snug group-hover:text-primary-600 transition-colors line-clamp-2 break-words">
                {product.ten_san_pham}
              </h3>
            </Link>

            <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 mb-1.5 hidden sm:block">
              {product.mo_ta || 'Linh kiện điện tử chất lượng cao.'}
            </p>

            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-3 h-3 fill-amber-300 text-amber-300" />
              ))}
            </div>
          </div>

          {/* Bottom: giá + nút */}
          <div className="flex items-end justify-between mt-2 sm:mt-3 gap-1.5 flex-wrap">
            <div className="min-w-0">
              <p className="text-base sm:text-lg font-bold text-primary-600 leading-tight">
                {formatPrice(product.gia_ban)}
              </p>
              {product.gia_goc && (
                <p className="text-xs text-gray-400 line-through leading-tight hidden sm:block">
                  {formatPrice(product.gia_goc)}
                </p>
              )}
              <p className={`text-xs mt-0.5 hidden sm:block ${product.so_luong_ton > 0 ? 'text-green-600' : 'text-red-500'}`}>
                {product.so_luong_ton > 0 ? 'Còn hàng' : 'Hết hàng'}
              </p>
            </div>

            <button
              onClick={() => product.so_luong_ton > 0 && themVaoGio(product)}
              disabled={product.so_luong_ton === 0}
              className="flex-shrink-0 flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2.5 bg-primary-600 text-white text-[11px] sm:text-sm font-medium rounded-full hover:bg-primary-700 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-sm"
            >
              <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="whitespace-nowrap hidden sm:inline">Thêm giỏ</span>
              <span className="whitespace-nowrap sm:hidden">Thêm</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
