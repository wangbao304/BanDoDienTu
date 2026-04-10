import { ShoppingCart, CheckCircle, Package } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function CartToast() {
  const { cartToast, tongSoLuong } = useCart()
  if (!cartToast) return null

  return (
    <div className="fixed bottom-6 right-6 z-[9999] animate-slide-in-right">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 flex items-center gap-3 min-w-[280px] max-w-[340px]">
        {/* Ảnh sản phẩm */}
        <div className="w-12 h-12 rounded-xl overflow-hidden bg-orange-50 flex-shrink-0 flex items-center justify-center">
          {cartToast.hinh_anh
            ? <img src={cartToast.hinh_anh} alt="" className="w-full h-full object-cover" />
            : <Package size={20} className="text-orange-400" />}
        </div>

        {/* Nội dung */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <CheckCircle size={13} className="text-green-500 flex-shrink-0" />
            <span className="text-xs font-semibold text-green-600">Đã thêm vào giỏ hàng</span>
          </div>
          <p className="text-sm font-medium text-gray-800 truncate">{cartToast.ten}</p>
        </div>

        {/* Nút xem giỏ */}
        <Link to="/gio-hang"
          className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-white whitespace-nowrap"
          style={{ background: 'linear-gradient(135deg,#f97316,#06b6d4)' }}>
          <ShoppingCart size={12} />
          <span>{tongSoLuong}</span>
        </Link>
      </div>
    </div>
  )
}
