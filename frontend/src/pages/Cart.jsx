import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight } from 'lucide-react'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

export default function Cart() {
  const { items, xoaKhoiGio, capNhatSoLuong, tongTien, xoaGioHang } = useCart()
  const { user, openLogin } = useAuth()
  const navigate = useNavigate()
  const [pendingCheckout, setPendingCheckout] = useState(false)

  // Sau khi đăng nhập thành công trong khi chờ thanh toán → tự động chuyển trang
  useEffect(() => {
    if (user && pendingCheckout) {
      setPendingCheckout(false)
      navigate('/thanh-toan')
    }
  }, [user, pendingCheckout, navigate])

  const handleCheckout = () => {
    if (!user) {
      setPendingCheckout(true)
      openLogin()
    } else {
      navigate('/thanh-toan')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-cyan-50">
      

      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
        <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-6 sm:mb-8 flex items-center space-x-3">
          <ShoppingCart className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500" />
          <span>Giỏ hàng</span>
          {items.length > 0 && (
            <span className="text-base sm:text-lg font-normal text-gray-500">({items.length} sản phẩm)</span>
          )}
        </h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-xl p-10 sm:p-16 text-center animate-scale-in">
            <ShoppingCart className="w-16 sm:w-24 h-16 sm:h-24 text-gray-200 mx-auto mb-6" />
            <h2 className="text-xl sm:text-2xl font-bold text-gray-700 mb-3">Giỏ hàng trống</h2>
            <p className="text-gray-500 mb-8">Hãy thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm.</p>
            <Link
              to="/san-pham"
              className="inline-flex items-center space-x-2 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-semibold rounded-full hover:from-orange-600 hover:to-cyan-600 transition-all transform hover:scale-105 shadow-lg"
            >
              <span>Xem sản phẩm</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Cart items */}
            <div className="lg:col-span-2 space-y-3 sm:space-y-4">
              {items.map((item) => (
                <div key={item._id} className="bg-white rounded-2xl shadow-lg p-4 sm:p-5 animate-slide-up">
                  {/* Row 1: ảnh + tên + xóa */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-orange-100 to-cyan-100 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden">
                      {item.hinh_anh ? (
                        <img src={item.hinh_anh} alt={item.ten_san_pham} className="w-full h-full object-cover rounded-xl" />
                      ) : (
                        <ShoppingCart className="w-7 h-7 text-cyan-300" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <Link to={`/san-pham/${item._id}`} className="font-semibold text-gray-900 hover:text-orange-600 transition-colors line-clamp-2 block text-sm sm:text-base">
                        {item.ten_san_pham}
                      </Link>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">SKU: {item.ma_san_pham}</p>
                      <p className="text-orange-600 font-bold text-sm sm:text-base mt-1">{formatPrice(item.gia_ban)}</p>
                    </div>

                    <button
                      onClick={() => xoaKhoiGio(item._id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Row 2: số lượng + tổng */}
                  <div className="flex items-center justify-between pl-0 sm:pl-[92px]">
                    <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                      <button
                        onClick={() => capNhatSoLuong(item._id, item.soLuong - 1)}
                        className="px-2.5 py-1.5 hover:bg-gray-100 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 py-1.5 font-semibold text-sm min-w-[2.5rem] text-center">{item.soLuong}</span>
                      <button
                        onClick={() => capNhatSoLuong(item._id, item.soLuong + 1)}
                        className="px-2.5 py-1.5 hover:bg-gray-100 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="font-bold text-gray-900 text-sm sm:text-base">{formatPrice(item.gia_ban * item.soLuong)}</p>
                  </div>
                </div>
              ))}

              <button
                onClick={xoaGioHang}
                className="text-sm text-red-500 hover:text-red-600 font-medium flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa tất cả</span>
              </button>
            </div>

            {/* Order summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-6 lg:sticky lg:top-24">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6">Tóm tắt đơn hàng</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Tạm tính ({items.reduce((s, i) => s + i.soLuong, 0)} sản phẩm)</span>
                    <span>{formatPrice(tongTien)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Phí vận chuyển</span>
                    <span className="text-green-600 font-medium">
                      {tongTien >= 500000 ? 'Miễn phí' : formatPrice(30000)}
                    </span>
                  </div>
                  {tongTien < 500000 && (
                    <p className="text-xs text-orange-600 bg-orange-50 px-3 py-2 rounded-lg">
                      Mua thêm {formatPrice(500000 - tongTien)} để được miễn phí vận chuyển!
                    </p>
                  )}
                </div>

                <div className="border-t pt-4 mb-6">
                  <div className="flex justify-between font-bold text-base sm:text-lg">
                    <span>Tổng cộng</span>
                    <span className="text-orange-600">
                      {formatPrice(tongTien + (tongTien >= 500000 ? 0 : 30000))}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="block w-full text-center py-3.5 sm:py-4 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-semibold rounded-full hover:from-orange-600 hover:to-cyan-600 transition-all transform hover:scale-105 shadow-lg mb-3"
                >
                  Tiến hành thanh toán
                </button>
                <Link
                  to="/san-pham"
                  className="block w-full text-center py-3 border-2 border-gray-200 text-gray-700 font-medium rounded-full hover:border-orange-300 transition-all text-sm"
                >
                  Tiếp tục mua sắm
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
