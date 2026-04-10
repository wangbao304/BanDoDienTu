import { useLocation, Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { CheckCircle, Package, Home, ShoppingBag } from 'lucide-react'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function DatHangThanhCong() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const maDonHang = state?.maDonHang
  const phuongThuc = state?.phuongThuc

  // Nếu vào thẳng URL này không qua checkout → về trang chủ
  useEffect(() => {
    if (!maDonHang) navigate('/', { replace: true })
  }, [maDonHang, navigate])

  if (!maDonHang) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-cyan-50 flex flex-col">
      <Header />
      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md animate-scale-in text-center">

          {/* Icon */}
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center">
              <Package size={40} className="text-green-500" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-9 h-9 bg-green-500 rounded-full flex items-center justify-center border-4 border-white">
              <CheckCircle size={18} color="white" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">Đặt hàng thành công!</h2>
          <p className="text-gray-500 text-sm mb-4">Cảm ơn bạn đã mua hàng tại TechParts.</p>

          {/* Mã đơn hàng */}
          <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4 mb-5">
            <p className="text-xs text-gray-500 mb-1">Mã đơn hàng của bạn</p>
            <p className="text-xl font-bold text-orange-600 font-mono">{maDonHang}</p>
          </div>

          {/* Bank transfer info */}
          {phuongThuc === 'bank_transfer' && (
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-5 text-left">
              <p className="text-sm font-semibold text-blue-800 mb-2">Thông tin chuyển khoản</p>
              <div className="space-y-1.5 text-sm text-blue-700">
                <p>Ngân hàng: <strong>Vietcombank</strong></p>
                <p>Số TK: <strong>0123 456 789</strong></p>
                <p>Chủ TK: <strong>TECHPARTS VIETNAM</strong></p>
                <p>Nội dung CK: <strong className="font-mono">{maDonHang}</strong></p>
              </div>
            </div>
          )}

          <p className="text-gray-400 text-xs mb-7">
            Chúng tôi sẽ liên hệ xác nhận và giao hàng sớm nhất có thể.
          </p>

          <div className="flex flex-col gap-3">
            <Link to="/"
              className="flex items-center justify-center gap-2 w-full py-3.5 bg-gradient-to-r from-orange-500 to-cyan-500
                text-white font-semibold rounded-full hover:from-orange-600 hover:to-cyan-600 transition-all hover:scale-105 shadow-lg">
              <Home size={16} /> Về trang chủ
            </Link>
            <Link to="/san-pham"
              className="flex items-center justify-center gap-2 w-full py-3.5 border-2 border-gray-200
                text-gray-700 font-semibold rounded-full hover:border-orange-300 hover:text-orange-600 transition-all">
              <ShoppingBag size={16} /> Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
