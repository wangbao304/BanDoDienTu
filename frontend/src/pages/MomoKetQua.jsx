import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { CheckCircle, XCircle, RefreshCw, ClipboardList } from 'lucide-react'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'
import { formatVND } from '../utils/format'
import { momoAPI } from '../services/api'

export default function MomoKetQua() {
  const [params] = useSearchParams()
  const [status, setStatus] = useState('loading')
  const { xoaGioHang } = useCart()

  const orderId = params.get('orderId')
  const [amount, setAmount] = useState(params.get('amount'))
  const [message, setMessage] = useState(params.get('message'))

  // Không tin resultCode trên URL: gửi cả query (có chữ ký MoMo) lên server kiểm tra và cập nhật đơn
  useEffect(() => {
    if (!params.get('signature')) { setStatus('fail'); return }
    momoAPI.xacNhan(Object.fromEntries(params))
      .then(({ data }) => {
        setAmount(data.tien_thanh_toan)
        const success = data.trang_thai !== 'huy' && data.trang_thai !== 'cho_thanh_toan'
        setStatus(success ? 'success' : 'fail')
        if (success) xoaGioHang()
      })
      .catch((err) => {
        setMessage(err.response?.data?.message || 'Không xác nhận được giao dịch.')
        setStatus('fail')
      })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <RefreshCw size={36} className="text-primary-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="max-w-lg mx-auto px-6 py-24 text-center">
        <div className="bg-white rounded-3xl shadow-2xl p-12 animate-scale-in">

          {status === 'success' ? (
            <>
              {/* Icon thành công */}
              <div className="relative w-28 h-28 mx-auto mb-6">
                <div className="w-28 h-28 bg-[#fdf2f8] rounded-full flex items-center justify-center">
                  {/* Logo MoMo */}
                  <svg width="56" height="56" viewBox="0 0 100 100" fill="none">
                    <rect width="100" height="100" rx="24" fill="#ae2070" />
                    <circle cx="35" cy="50" r="18" fill="white" />
                    <circle cx="65" cy="50" r="18" fill="white" />
                    <rect x="35" y="32" width="30" height="36" fill="white" />
                    <circle cx="35" cy="50" r="10" fill="#ae2070" />
                    <circle cx="65" cy="50" r="10" fill="#ae2070" />
                  </svg>
                </div>
                <div className="absolute -bottom-1 -right-1 w-9 h-9 bg-green-500 rounded-full flex items-center justify-center border-4 border-white">
                  <CheckCircle size={18} color="white" />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-2">Thanh toán thành công!</h2>
              <p className="text-gray-500 text-sm mb-5">Giao dịch MoMo của bạn đã hoàn tất.</p>

              <div className="bg-[#fdf2f8] rounded-2xl p-4 mb-6 text-left space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Mã đơn hàng</span>
                  <span className="font-mono font-bold text-gray-900">{orderId}</span>
                </div>
                {amount && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Số tiền</span>
                    <span className="font-bold text-[#ae2070]">{formatVND(Number(amount))}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Phương thức</span>
                  <span className="font-medium text-gray-800">Ví MoMo</span>
                </div>
              </div>

              <p className="text-gray-400 text-xs mb-8">
                Chúng tôi sẽ xử lý đơn hàng và giao hàng sớm nhất có thể.
              </p>
            </>
          ) : (
            <>
              <div className="w-28 h-28 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <XCircle size={56} className="text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Thanh toán thất bại</h2>
              <p className="text-gray-500 text-sm mb-5">
                {message || 'Giao dịch không thành công. Vui lòng thử lại.'}
              </p>
              {orderId && (
                <p className="text-xs text-gray-400 mb-8">Mã đơn hàng: <span className="font-mono font-bold">{orderId}</span></p>
              )}
            </>
          )}

          <div className="flex flex-col gap-3">
            {status === 'success' ? (
              <>
                <Link to="/tai-khoan?tab=donhang"
                  className="flex items-center justify-center gap-2 w-full py-3.5 bg-primary-600 text-white font-semibold rounded-full
                    hover:bg-primary-700 transition-all hover:scale-105 shadow-lg">
                  <ClipboardList size={16} /> Theo dõi đơn hàng
                </Link>
                <Link to="/"
                  className="block w-full py-3.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-full
                    hover:border-primary-300 hover:text-primary-600 transition-all">
                  Về trang chủ
                </Link>
              </>
            ) : (
              <>
                <Link to="/"
                  className="block w-full py-3.5 bg-primary-600 text-white font-semibold rounded-full
                    hover:bg-primary-700 transition-all hover:scale-105 shadow-lg">
                  Về trang chủ
                </Link>
                <Link to="/gio-hang"
                  className="block w-full py-3.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-full
                    hover:border-primary-300 hover:text-primary-600 transition-all">
                  Thử lại
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
