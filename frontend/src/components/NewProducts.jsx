import { ChevronRight, Package } from 'lucide-react'
import { Link } from 'react-router-dom'

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

export default function NewProducts({ products }) {
  if (!products?.length) return null

  return (
    <div className="mt-8 sm:mt-12">
      <h3 className="text-lg sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Sản phẩm mới nhất</h3>
      <div className="grid gap-4">
        {products.map((product) => (
          <Link
            key={product._id}
            to={`/san-pham/${product._id}`}
            className="w-full min-w-0 bg-white/60 backdrop-blur-sm rounded-xl p-3 sm:p-5 hover:bg-white transition-all duration-300 border border-gray-100 hover:border-primary-200 group overflow-hidden block"
          >
            <div className="flex items-center gap-3 sm:gap-4 flex-nowrap">
              <div className="w-16 h-16 bg-primary-100 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden">
                {product.hinh_anh ? (
                  <img src={product.hinh_anh} alt={product.ten_san_pham} className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <Package className="w-7 h-7 text-primary-400" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] sm:text-xs font-medium rounded-md whitespace-nowrap">
                    {product.danh_muc_id?.ten_danh_muc || 'Linh kiện'}
                  </span>
                  <span className="text-[10px] sm:text-xs text-gray-400 font-mono truncate">#{product.ma_san_pham}</span>
                </div>
                <h4 className="text-sm font-semibold text-gray-900 group-hover:text-primary-600 transition-colors truncate">
                  {product.ten_san_pham}
                </h4>
                <p className={`text-xs mt-0.5 ${product.so_luong_ton > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {product.so_luong_ton > 0 ? 'Còn hàng' : 'Hết hàng'}
                </p>
              </div>

              <div className="flex-shrink-0 flex items-center gap-1 sm:gap-2">
                <div className="min-w-0 text-right">
                  <p className="text-sm sm:text-base font-bold text-primary-600 leading-tight block">{formatPrice(product.gia_ban)}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-primary-500 transition-colors flex-shrink-0" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
