import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronDown, Percent, Truck, CreditCard, Smartphone, RefreshCw, CheckCircle, UserCheck } from 'lucide-react'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { donHangAPI, khuyenMaiAPI, momoAPI } from '../services/api'

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

const PAYMENT_METHODS = [
  {
    value: 'cod',
    label: 'Thanh toán khi nhận hàng',
    sub: 'Trả tiền mặt khi shipper giao hàng',
    icon: Truck,
    color: '#16a34a',
    bg: '#f0fdf4',
  },
  {
    value: 'bank_transfer',
    label: 'Chuyển khoản ngân hàng',
    sub: 'Chuyển khoản qua Internet Banking',
    icon: CreditCard,
    color: '#2563eb',
    bg: '#eff4ff',
  },
  {
    value: 'momo',
    label: 'Ví MoMo',
    sub: 'Thanh toán qua ứng dụng MoMo',
    icon: null,
    color: '#ae2070',
    bg: '#fdf2f8',
    isMomo: true,
  },
]

export default function Checkout() {
  const { items, tongTien, xoaGioHang } = useCart()
  const { user, openLogin } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    ho_ten: '', email: '', so_dien_thoai: '', dia_chi_giao: '',
    phuong_thuc_tt: 'cod',
  })
  const [autoFilled, setAutoFilled] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false) // mobile summary accordion

  useEffect(() => {
    if (user) {
      setForm(f => ({
        ...f,
        ho_ten: user.ho_ten || f.ho_ten,
        email: user.email || f.email,
        so_dien_thoai: user.so_dien_thoai || f.so_dien_thoai,
        dia_chi_giao: user.dia_chi || f.dia_chi_giao,
      }))
      if (user.ho_ten || user.so_dien_thoai || user.dia_chi) setAutoFilled(true)
    }
  }, [user])

  const [maCode, setMaCode] = useState('')
  const [coupon, setCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [momoLoading, setMomoLoading] = useState(false)

  const shippingFee = tongTien >= 500000 ? 0 : 30000
  const giamGia = coupon
    ? coupon.loai_giam === 'phan_tram'
      ? Math.min(tongTien * (coupon.gia_tri_giam / 100), tongTien)
      : Math.min(coupon.gia_tri_giam, tongTien)
    : 0
  const finalTotal = tongTien + shippingFee - giamGia

  const handleCoupon = async (e) => {
    e.preventDefault()
    setCouponError(''); setCoupon(null)
    try {
      const res = await khuyenMaiAPI.kiemTra(maCode)
      if (tongTien < (res.data.gia_tri_toi_thieu || 0)) {
        setCouponError(`Đơn tối thiểu ${formatPrice(res.data.gia_tri_toi_thieu)} để dùng mã này.`)
        return
      }
      setCoupon(res.data)
    } catch {
      setCouponError('Mã không hợp lệ hoặc đã hết hạn.')
    }
  }

  const handleSubmitNormal = async () => {
    const payload = {
      nguoi_dung_id: user?._id || null,
      tong_tien: tongTien,
      giam_gia: giamGia,
      tien_thanh_toan: finalTotal,
      dia_chi_giao: `${form.ho_ten} | ${form.so_dien_thoai} | ${form.dia_chi_giao}`,
      phuong_thuc_tt: form.phuong_thuc_tt,
      chi_tiet: items.map(i => ({ san_pham_id: i._id, so_luong: i.soLuong, don_gia: i.gia_ban })),
    }
    const res = await donHangAPI.create(payload)
    xoaGioHang()
    navigate('/dat-hang-thanh-cong', {
      replace: true,
      state: {
        maDonHang: res.data.ma_don_hang,
        phuongThuc: form.phuong_thuc_tt,
        hoTen: form.ho_ten,
        soDienThoai: form.so_dien_thoai,
        diaChiGiao: form.dia_chi_giao,
        tongTien: finalTotal,
        soSanPham: items.length,
      },
    })
  }

  const handleSubmitMomo = async () => {
    setMomoLoading(true)
    try {
      const orderData = {
        nguoi_dung_id: user?._id || null,
        tong_tien: tongTien,
        giam_gia: giamGia,
        tien_thanh_toan: finalTotal,
        dia_chi_giao: `${form.ho_ten} | ${form.so_dien_thoai} | ${form.dia_chi_giao}`,
        phuong_thuc_tt: 'momo',
        chi_tiet: items.map(i => ({ san_pham_id: i._id, so_luong: i.soLuong, don_gia: i.gia_ban })),
      }
      const res = await momoAPI.create({
        amount: finalTotal,
        orderInfo: `Thanh toán đơn hàng TechParts - ${form.ho_ten}`,
        orderData,
      })
      window.location.href = res.data.payUrl
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể kết nối MoMo. Vui lòng thử lại.')
    } finally {
      setMomoLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (items.length === 0) return
    setSubmitting(true)
    try {
      if (form.phuong_thuc_tt === 'momo') {
        await handleSubmitMomo()
      } else {
        await handleSubmitNormal()
      }
    } catch {
      alert('Có lỗi xảy ra. Vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    if (!user) { openLogin(); navigate('/gio-hang', { replace: true }) }
  }, [])

  useEffect(() => {
    if (items.length === 0) navigate('/gio-hang', { replace: true })
  }, [items.length])

  if (items.length === 0) return null

  const isLoading = submitting || momoLoading

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-cyan-50">

      {/* ── Mobile: Thanh tóm tắt đơn hàng sticky ── */}
      <div className="lg:hidden sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
        <button
          type="button"
          onClick={() => setSummaryOpen(v => !v)}
          className="w-full flex items-center justify-between px-4 py-3"
        >
          <span className="flex items-center gap-2 text-sm font-medium text-orange-600">
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${summaryOpen ? 'rotate-180' : ''}`}
            />
            {summaryOpen ? 'Ẩn' : 'Xem'} tóm tắt đơn hàng
            <span className="bg-orange-100 text-orange-700 text-xs font-semibold px-2 py-0.5 rounded-full">
              {items.length} sp
            </span>
          </span>
          <span className="text-base font-bold text-gray-900">{formatPrice(finalTotal)}</span>
        </button>

        {/* Panel mở rộng */}
        {summaryOpen && (
          <div className="px-4 pb-4 border-t border-gray-100 bg-white animate-slide-up">
            {/* Danh sách sản phẩm */}
            <div className="space-y-3 pt-3 max-h-52 overflow-y-auto">
              {items.map(item => (
                <div key={item._id} className="flex items-center gap-3">
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden">
                      {item.hinh_anh
                        ? <img src={item.hinh_anh} alt={item.ten_san_pham} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-gray-300 text-xl">📦</div>
                      }
                    </div>
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-orange-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {item.soLuong}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.ten_san_pham}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 flex-shrink-0">{formatPrice(item.gia_ban * item.soLuong)}</p>
                </div>
              ))}
            </div>

            {/* Mã coupon */}
            <form onSubmit={handleCoupon} className="flex gap-2 mt-3">
              <input type="text" value={maCode} onChange={e => setMaCode(e.target.value.toUpperCase())}
                placeholder="Mã khuyến mãi"
                className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-orange-400 font-mono uppercase" />
              <button type="submit" className="px-3 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 transition-colors">
                <Percent className="w-4 h-4" />
              </button>
            </form>
            {coupon && (
              <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1">
                <CheckCircle size={12} />
                {coupon.ten_khuyen_mai} — giảm {coupon.loai_giam === 'phan_tram' ? `${coupon.gia_tri_giam}%` : formatPrice(coupon.gia_tri_giam)}
              </p>
            )}
            {couponError && <p className="text-xs text-red-500 mt-1.5">{couponError}</p>}

            {/* Tổng */}
            <div className="space-y-1.5 text-sm border-t pt-3 mt-3">
              <div className="flex justify-between text-gray-500">
                <span>Tạm tính</span><span>{formatPrice(tongTien)}</span>
              </div>
              {giamGia > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Giảm giá</span><span>-{formatPrice(giamGia)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500">
                <span>Vận chuyển</span>
                <span className={shippingFee === 0 ? 'text-green-600 font-medium' : ''}>
                  {shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2 border-t">
                <span>Tổng cộng</span>
                <span className="text-orange-600">{formatPrice(finalTotal)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-12">
        <Link to="/gio-hang" className="flex items-center space-x-1 text-orange-600 hover:text-orange-700 font-medium mb-5 sm:mb-8">
          <ChevronLeft className="w-4 h-4" />
          <span>Quay lại giỏ hàng</span>
        </Link>

        <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-5 sm:mb-8">Thanh toán</h1>

        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
          {/* ── Form ── */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">

            {/* Thông tin giao hàng */}
            <div className="bg-white rounded-2xl shadow-lg p-5 sm:p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-900">Thông tin giao hàng</h2>
                {autoFilled && (
                  <span className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 border border-green-100 px-2.5 py-1 rounded-full">
                    <UserCheck size={12} />
                    Điền tự động
                  </span>
                )}
              </div>

              {autoFilled && (
                <div className="flex items-start gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-xl mb-4">
                  <UserCheck className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-green-700">
                    Thông tin đã được điền từ tài khoản. Kiểm tra lại trước khi đặt hàng.
                  </p>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { name: 'ho_ten', label: 'Họ và tên', type: 'text', placeholder: 'Nguyễn Văn A' },
                  { name: 'email', label: 'Email', type: 'email', placeholder: 'email@example.com' },
                  { name: 'so_dien_thoai', label: 'Số điện thoại', type: 'tel', placeholder: '0901 234 567' },
                  { name: 'dia_chi_giao', label: 'Địa chỉ giao hàng', type: 'text', placeholder: 'Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành', full: true },
                ].map(({ name, label, type, placeholder, full }) => (
                  <div key={name} className={full ? 'sm:col-span-2' : ''}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                    <input
                      type={type} required value={form[name]}
                      onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
                      placeholder={placeholder}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm
                        focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Phương thức thanh toán */}
            <div className="bg-white rounded-2xl shadow-lg p-5 sm:p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-5">Phương thức thanh toán</h2>
              <div className="space-y-3">
                {PAYMENT_METHODS.map(opt => {
                  const Icon = opt.icon
                  const active = form.phuong_thuc_tt === opt.value
                  return (
                    <label key={opt.value}
                      className="flex items-center gap-4 p-4 border-2 rounded-2xl cursor-pointer transition-all duration-200"
                      style={active ? { borderColor: opt.color, background: opt.bg } : { borderColor: '#e5e7eb' }}
                    >
                      <input type="radio" name="phuong_thuc_tt" value={opt.value}
                        checked={active}
                        onChange={e => setForm(f => ({ ...f, phuong_thuc_tt: e.target.value }))}
                        className="sr-only" />
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: active ? opt.color : '#f3f4f6' }}>
                        {opt.isMomo
                          ? (
                            <svg width="22" height="22" viewBox="0 0 48 48" fill="none">
                              <circle cx="17" cy="24" r="7" fill={active ? 'white' : 'white'} />
                              <circle cx="31" cy="24" r="7" fill={active ? 'white' : 'white'} />
                              <rect x="17" y="17" width="14" height="14" fill={active ? 'white' : 'white'} />
                              <circle cx="17" cy="24" r="4" fill={active ? '#ae2070' : '#ae2070'} />
                              <circle cx="31" cy="24" r="4" fill={active ? '#ae2070' : '#ae2070'} />
                            </svg>
                          )
                          : <Icon size={20} color={active ? '#fff' : '#9ca3af'} />
                        }
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900">{opt.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{opt.sub}</p>
                      </div>
                      <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                        style={active ? { borderColor: opt.color } : { borderColor: '#d1d5db' }}>
                        {active && <div className="w-2.5 h-2.5 rounded-full" style={{ background: opt.color }} />}
                      </div>
                    </label>
                  )
                })}
              </div>

              {form.phuong_thuc_tt === 'momo' && (
                <div className="mt-4 p-4 bg-[#fdf2f8] border border-[#f9a8d4] rounded-xl">
                  <div className="flex items-start gap-3">
                    <Smartphone size={18} className="text-[#ae2070] flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-[#ae2070] mb-1">Thanh toán qua MoMo</p>
                      <p className="text-xs text-[#9d174d] leading-relaxed">
                        Sau khi nhấn <strong>"Đặt hàng"</strong>, bạn sẽ được chuyển đến trang thanh toán MoMo.
                        Quét mã QR hoặc dùng app MoMo để hoàn tất.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Nút đặt hàng */}
            <button type="submit" disabled={isLoading}
              className={`w-full py-4 text-white font-semibold rounded-full transition-all transform shadow-lg
                disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none
                ${form.phuong_thuc_tt === 'momo'
                  ? 'bg-gradient-to-r from-[#ae2070] to-[#d63384] hover:from-[#9d1461] hover:to-[#c02d75] hover:scale-105'
                  : 'bg-gradient-to-r from-orange-500 to-cyan-500 hover:from-orange-600 hover:to-cyan-600 hover:scale-105'
                }`}>
              {isLoading
                ? (
                  <span className="flex items-center justify-center gap-2">
                    <RefreshCw size={18} className="animate-spin" />
                    {form.phuong_thuc_tt === 'momo' ? 'Đang kết nối MoMo...' : 'Đang xử lý...'}
                  </span>
                )
                : form.phuong_thuc_tt === 'momo'
                  ? `Thanh toán MoMo — ${formatPrice(finalTotal)}`
                  : `Đặt hàng — ${formatPrice(finalTotal)}`
              }
            </button>
          </form>

          {/* ── Desktop: Order summary cột phải ── */}
          <div className="hidden lg:block space-y-4">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Đơn hàng ({items.length})</h2>
              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                {items.map(item => (
                  <div key={item._id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                      {item.hinh_anh
                        ? <img src={item.hinh_anh} alt={item.ten_san_pham} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-gray-300 text-lg">📦</div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.ten_san_pham}</p>
                      <p className="text-xs text-gray-500">x{item.soLuong}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 ml-2">{formatPrice(item.gia_ban * item.soLuong)}</p>
                  </div>
                ))}
              </div>

              {/* Mã coupon */}
              <div className="border-t pt-4 mb-4">
                <form onSubmit={handleCoupon} className="flex gap-2">
                  <input type="text" value={maCode} onChange={e => setMaCode(e.target.value.toUpperCase())}
                    placeholder="Mã khuyến mãi"
                    className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg
                      focus:outline-none focus:border-orange-400 font-mono uppercase" />
                  <button type="submit"
                    className="px-3 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 transition-colors">
                    <Percent className="w-4 h-4" />
                  </button>
                </form>
                {coupon && (
                  <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1">
                    <CheckCircle size={12} />
                    {coupon.ten_khuyen_mai} — giảm {coupon.loai_giam === 'phan_tram' ? `${coupon.gia_tri_giam}%` : formatPrice(coupon.gia_tri_giam)}
                  </p>
                )}
                {couponError && <p className="text-xs text-red-500 mt-1.5">{couponError}</p>}
              </div>

              {/* Tổng */}
              <div className="space-y-2 text-sm border-t pt-4">
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính</span><span>{formatPrice(tongTien)}</span>
                </div>
                {giamGia > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Giảm giá</span><span>-{formatPrice(giamGia)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Vận chuyển</span>
                  <span className={shippingFee === 0 ? 'text-green-600 font-medium' : ''}>
                    {shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                  <span>Tổng cộng</span>
                  <span className={form.phuong_thuc_tt === 'momo' ? 'text-[#ae2070]' : 'text-orange-600'}>
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <CheckCircle size={20} className="text-green-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">Thanh toán an toàn</p>
                <p className="text-xs text-gray-500">Thông tin được mã hóa SSL 256-bit</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
