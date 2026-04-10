import { useEffect, useState } from 'react'
import { Tag, Copy, Check, Clock, Percent, BadgePercent, Zap, ChevronRight, ShoppingCart, AlertCircle, CheckCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { khuyenMaiAPI } from '../services/api'

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function isExpiringSoon(dateStr) {
  const diff = new Date(dateStr) - new Date()
  return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000 // còn dưới 7 ngày
}

const cardGradients = [
  { bg: 'from-orange-500 to-red-500', light: 'bg-orange-50 border-orange-200', badge: 'bg-orange-100 text-orange-700' },
  { bg: 'from-cyan-500 to-blue-500', light: 'bg-cyan-50 border-cyan-200', badge: 'bg-cyan-100 text-cyan-700' },
  { bg: 'from-purple-500 to-pink-500', light: 'bg-purple-50 border-purple-200', badge: 'bg-purple-100 text-purple-700' },
  { bg: 'from-green-500 to-teal-500', light: 'bg-green-50 border-green-200', badge: 'bg-green-100 text-green-700' },
]

// ── Coupon Card ──────────────────────────────────────────────────────────────
function CouponCard({ km, idx }) {
  const [copied, setCopied] = useState(false)
  const style = cardGradients[idx % cardGradients.length]
  const expiring = isExpiringSoon(km.ngay_ket_thuc)

  const handleCopy = () => {
    navigator.clipboard.writeText(km.ma_khuyen_mai)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border ${style.light}`}>
      {/* Top band */}
      <div className={`bg-gradient-to-r ${style.bg} px-6 py-5 text-white relative overflow-hidden`}>
        {/* decorative circles */}
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full" />
        <div className="absolute -right-2 -bottom-4 w-16 h-16 bg-white/10 rounded-full" />

        <div className="relative flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <BadgePercent className="w-4 h-4" />
              <span className="text-xs font-medium uppercase tracking-wide opacity-80">
                {km.loai_giam === 'phan_tram' ? 'Giảm phần trăm' : 'Giảm tiền mặt'}
              </span>
              {expiring && (
                <span className="px-2 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full animate-pulse">
                  Sắp hết hạn!
                </span>
              )}
            </div>
            <p className="text-3xl font-black">
              {km.loai_giam === 'phan_tram'
                ? `${km.gia_tri_giam}%`
                : formatPrice(km.gia_tri_giam)}
            </p>
            <p className="text-white/80 text-sm mt-1">{km.ten_khuyen_mai}</p>
          </div>
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
            {km.loai_giam === 'phan_tram'
              ? <Percent className="w-7 h-7" />
              : <Tag className="w-7 h-7" />}
          </div>
        </div>
      </div>

      {/* Dashed separator */}
      <div className="relative flex items-center px-4">
        <div className="w-5 h-5 bg-orange-50 rounded-full border border-gray-100 flex-shrink-0 -ml-2.5" />
        <div className="flex-1 border-t-2 border-dashed border-gray-200 mx-1" />
        <div className="w-5 h-5 bg-orange-50 rounded-full border border-gray-100 flex-shrink-0 -mr-2.5" />
      </div>

      {/* Bottom info */}
      <div className="px-6 py-4 space-y-3">
        {km.gia_tri_toi_thieu > 0 && (
          <p className="text-xs text-gray-500 flex items-center space-x-1.5">
            <ShoppingCart className="w-3.5 h-3.5 text-gray-400" />
            <span>Đơn tối thiểu <span className="font-semibold text-gray-700">{formatPrice(km.gia_tri_toi_thieu)}</span></span>
          </p>
        )}
        <p className="text-xs text-gray-500 flex items-center space-x-1.5">
          <Clock className="w-3.5 h-3.5 text-gray-400" />
          <span>
            {formatDate(km.ngay_bat_dau)} — {formatDate(km.ngay_ket_thuc)}
          </span>
        </p>

        {/* Code + copy button */}
        <div className="flex items-center space-x-2 pt-1">
          <div className="flex-1 flex items-center justify-between bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl px-4 py-2.5">
            <span className="font-mono font-bold text-gray-800 tracking-widest text-sm">{km.ma_khuyen_mai}</span>
          </div>
          <button
            onClick={handleCopy}
            className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-xl font-medium text-sm transition-all ${
              copied
                ? 'bg-green-500 text-white'
                : `bg-gradient-to-r ${style.bg} text-white hover:shadow-md hover:scale-105`
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Đã copy!' : 'Copy'}</span>
          </button>
        </div>

        <Link
          to="/san-pham"
          className="flex items-center justify-center space-x-1.5 w-full py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:border-orange-300 hover:text-orange-600 transition-colors mt-1"
        >
          <span>Mua sắm ngay</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  )
}

// ── Check Coupon Widget ──────────────────────────────────────────────────────
function CheckCouponWidget() {
  const [code, setCode] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCheck = async (e) => {
    e.preventDefault()
    if (!code.trim()) return
    setResult(null)
    setError('')
    setLoading(true)
    try {
      const res = await khuyenMaiAPI.kiemTra(code.trim())
      setResult(res.data)
    } catch {
      setError('Mã không tồn tại, đã hết hạn hoặc bị vô hiệu hóa.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result.ma_khuyen_mai)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 text-white">
      <div className="max-w-xl mx-auto text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <BadgePercent className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Kiểm tra mã khuyến mãi</h2>
        <p className="text-gray-400 text-sm mb-6">Nhập mã coupon để kiểm tra tính hợp lệ và giá trị giảm giá</p>

        <form onSubmit={handleCheck} className="flex flex-col sm:flex-row gap-3 sm:space-x-3">
          <input
            type="text"
            value={code}
            onChange={(e) => { setCode(e.target.value.toUpperCase()); setResult(null); setError('') }}
            placeholder="Nhập mã (VD: GIAM10)"
            className="flex-1 px-5 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 font-mono text-sm focus:outline-none focus:border-orange-400 focus:bg-white/15 transition-all"
          />
          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="px-6 py-3.5 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-cyan-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {loading ? (
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : 'Kiểm tra'}
          </button>
        </form>

        {/* Kết quả hợp lệ */}
        {result && (
          <div className="mt-5 p-5 bg-green-500/20 border border-green-400/40 rounded-2xl text-left animate-scale-in">
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-green-300 text-sm mb-1">Mã hợp lệ!</p>
                <p className="text-white font-semibold">{result.ten_khuyen_mai}</p>
                <p className="text-2xl font-black text-green-300 my-1">
                  Giảm {result.loai_giam === 'phan_tram'
                    ? `${result.gia_tri_giam}%`
                    : formatPrice(result.gia_tri_giam)}
                </p>
                {result.gia_tri_toi_thieu > 0 && (
                  <p className="text-gray-400 text-xs">Đơn tối thiểu: {formatPrice(result.gia_tri_toi_thieu)}</p>
                )}
                <p className="text-gray-400 text-xs mt-1">HSD: {formatDate(result.ngay_ket_thuc)}</p>
              </div>
              <button
                onClick={handleCopy}
                className="flex items-center space-x-1 px-3 py-1.5 bg-green-500/30 hover:bg-green-500/50 rounded-lg text-green-300 text-xs font-medium transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Đã copy' : 'Copy mã'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Lỗi */}
        {error && (
          <div className="mt-5 p-4 bg-red-500/20 border border-red-400/40 rounded-2xl flex items-center space-x-3 animate-scale-in">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-red-300 text-sm text-left">{error}</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function KhuyenMai() {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    khuyenMaiAPI.getAll()
      .then((res) => setCoupons(res.data.filter((k) => k.trang_thai)))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-cyan-50">
      <Header />

      {/* Hero banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-orange-600 via-red-500 to-cyan-600 py-10 sm:py-16 lg:py-24">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-10 w-40 h-40 bg-white rounded-full" />
          <div className="absolute bottom-4 right-10 w-60 h-60 bg-white rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-white rounded-full" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 text-center text-white">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 bg-white/20 rounded-full mb-4 text-xs sm:text-sm font-medium">
            <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Ưu đãi đang diễn ra</span>
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-7xl font-black mb-3 sm:mb-4 text-display leading-tight">
            Khuyến Mãi
          </h1>
          <p className="text-sm sm:text-xl text-white/80 max-w-2xl mx-auto mb-6 sm:mb-8">
            Săn mã giảm giá, tiết kiệm tối đa khi mua linh kiện điện tử chính hãng
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/san-pham"
              className="px-6 sm:px-8 py-3 sm:py-3.5 bg-white text-orange-600 font-bold rounded-full hover:bg-gray-50 transition-all hover:scale-105 shadow-xl flex items-center space-x-2 text-sm sm:text-base"
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Mua sắm ngay</span>
            </Link>
            <a
              href="#danh-sach"
              className="px-6 sm:px-8 py-3 sm:py-3.5 bg-white/20 border border-white/30 text-white font-bold rounded-full hover:bg-white/30 transition-all hover:scale-105 flex items-center space-x-2 text-sm sm:text-base"
            >
              <Tag className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Xem mã giảm giá</span>
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-14 space-y-10 sm:space-y-16">

        {/* Hướng dẫn sử dụng */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <Zap className="w-5 h-5 text-orange-500" />
            <span>Cách sử dụng mã giảm giá</span>
          </h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { step: '01', icon: ShoppingCart, title: 'Thêm sản phẩm', desc: 'Chọn linh kiện cần mua và thêm vào giỏ hàng' },
              { step: '02', icon: Copy, title: 'Copy mã coupon', desc: 'Sao chép mã khuyến mãi từ danh sách bên dưới' },
              { step: '03', icon: Check, title: 'Áp dụng khi thanh toán', desc: 'Dán mã vào ô coupon ở trang thanh toán để được giảm giá' },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="bg-white rounded-2xl p-6 shadow-lg flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-black text-sm">
                  {step}
                </div>
                <div>
                  <p className="font-bold text-gray-900 mb-1">{title}</p>
                  <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Danh sách mã */}
        <section id="danh-sach">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
              <Tag className="w-5 h-5 text-orange-500" />
              <span>Mã giảm giá hiện có</span>
              {!loading && (
                <span className="ml-2 px-2.5 py-0.5 bg-orange-100 text-orange-700 text-sm font-semibold rounded-full">
                  {coupons.length}
                </span>
              )}
            </h2>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => (
                <div key={i} className="bg-white rounded-2xl h-64 animate-pulse shadow-lg" />
              ))}
            </div>
          ) : coupons.length === 0 ? (
            <div className="bg-white rounded-2xl p-16 shadow-lg text-center">
              <Tag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <p className="text-xl font-semibold text-gray-500">Hiện chưa có mã khuyến mãi</p>
              <p className="text-sm text-gray-400 mt-2">Quay lại sau để nhận ưu đãi mới nhất</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {coupons.map((km, idx) => (
                <CouponCard key={km._id} km={km} idx={idx} />
              ))}
            </div>
          )}
        </section>

        {/* Widget kiểm tra mã */}
        <section>
          <CheckCouponWidget />
        </section>

      </div>

      <Footer />
    </div>
  )
}
