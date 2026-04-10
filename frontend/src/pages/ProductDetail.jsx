import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ShoppingCart, Star, Package, ChevronLeft, Plus, Minus, Tag, LogIn, Reply } from 'lucide-react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { sanPhamAPI, danhGiaAPI } from '../services/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

export default function ProductDetail() {
  const { id } = useParams()
  const { themVaoGio } = useCart()
  const { user, openLogin } = useAuth()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [addedMsg, setAddedMsg] = useState('')
  const [reviewForm, setReviewForm] = useState({ diem_danh_gia: 5, noi_dung: '' })
  const [reviewSent, setReviewSent] = useState(false)
  const [reviewError, setReviewError] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.all([
      sanPhamAPI.getById(id),
      danhGiaAPI.getAll({ san_pham_id: id, da_duyet: true }),
    ]).then(([spRes, dgRes]) => {
      setProduct(spRes.data)
      setReviews(dgRes.data)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = () => {
    if (!product || product.so_luong_ton === 0) return
    themVaoGio(product, quantity)
    setAddedMsg('Đã thêm vào giỏ hàng!')
    setTimeout(() => setAddedMsg(''), 2000)
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!user) { openLogin(); return }
    setReviewError('')
    try {
      const res = await danhGiaAPI.create({ san_pham_id: id, ...reviewForm })
      setReviews((prev) => [res.data, ...prev])
      setReviewSent(true)
    } catch (err) {
      setReviewError(err?.response?.data?.message || 'Gửi đánh giá thất bại.')
    }
  }

  const discount = product?.gia_goc
    ? Math.round(((product.gia_goc - product.gia_ban) / product.gia_goc) * 100)
    : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-cyan-50">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="bg-white rounded-2xl h-96 animate-pulse shadow-lg"></div>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => <div key={i} className="bg-white rounded-xl h-12 animate-pulse shadow"></div>)}
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-cyan-50">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-20 text-center">
          <Package className="w-20 h-20 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Không tìm thấy sản phẩm</h2>
          <Link to="/san-pham" className="text-orange-600 hover:underline">← Quay lại danh sách</Link>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-cyan-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-500 mb-5 sm:mb-8">
          <Link to="/" className="hover:text-orange-600">Trang chủ</Link>
          <span>/</span>
          <Link to="/san-pham" className="hover:text-orange-600">Sản phẩm</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium truncate">{product.ten_san_pham}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 sm:gap-12 mb-10 sm:mb-16">
          {/* Image */}
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden animate-scale-in">
            <div className="relative h-64 sm:h-96 bg-gradient-to-br from-orange-100 to-cyan-100 flex items-center justify-center">
              {product.hinh_anh ? (
                <img src={product.hinh_anh} alt={product.ten_san_pham} className="w-full h-full object-contain p-8" />
              ) : (
                <Package className="w-32 h-32 text-cyan-300" />
              )}
              {discount > 0 && (
                <div className="absolute top-4 right-4 px-3 py-1 bg-red-500 text-white font-bold rounded-full">
                  -{discount}%
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="animate-slide-up">
            <div className="flex items-center space-x-3 mb-4">
              <span className="px-3 py-1 bg-orange-100 text-orange-700 text-sm font-medium rounded-lg flex items-center space-x-1">
                <Tag className="w-3 h-3" />
                <span>{product.danh_muc_id?.ten_danh_muc || 'Linh kiện'}</span>
              </span>
              <span className="text-sm text-gray-400 font-mono bg-gray-100 px-2 py-1 rounded">SKU: {product.ma_san_pham}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 leading-tight">
              {product.ten_san_pham}
            </h1>

            <div className="flex items-center space-x-2 mb-6">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-5 h-5 fill-orange-400 text-orange-400" />
              ))}
              <span className="text-sm text-gray-500">({reviews.length} đánh giá)</span>
            </div>

            <div className="mb-4 sm:mb-6">
              <p className="text-3xl sm:text-4xl font-bold text-orange-600">{formatPrice(product.gia_ban)}</p>
              {product.gia_goc && (
                <div className="flex items-center space-x-2 mt-1">
                  <p className="text-gray-400 line-through">{formatPrice(product.gia_goc)}</p>
                  <span className="text-sm text-red-500 font-medium">Tiết kiệm {formatPrice(product.gia_goc - product.gia_ban)}</span>
                </div>
              )}
            </div>

            <p className="text-gray-600 leading-relaxed mb-6">{product.mo_ta || 'Linh kiện điện tử chất lượng cao, chính hãng.'}</p>

            <div className="flex items-center space-x-2 mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${product.so_luong_ton > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {product.so_luong_ton > 0 ? `Còn ${product.so_luong_ton} sản phẩm` : 'Hết hàng'}
              </span>
            </div>

            {/* Quantity */}
            {product.so_luong_ton > 0 && (
              <div className="flex items-center space-x-4 mb-6">
                <span className="text-sm font-medium text-gray-700">Số lượng:</span>
                <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 hover:bg-gray-100 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 py-2 font-semibold min-w-[3rem] text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.so_luong_ton, quantity + 1))}
                    className="px-3 py-2 hover:bg-gray-100 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                disabled={product.so_luong_ton === 0}
                className="flex-1 py-3.5 sm:py-4 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-semibold rounded-full hover:from-orange-600 hover:to-cyan-600 transition-all transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>{addedMsg || 'Thêm vào giỏ hàng'}</span>
              </button>
              <Link
                to="/gio-hang"
                className="sm:flex-none text-center px-6 py-3.5 sm:py-4 border-2 border-orange-500 text-orange-600 font-semibold rounded-full hover:bg-orange-50 transition-all"
              >
                Giỏ hàng
              </Link>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="bg-white rounded-3xl shadow-xl p-4 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5 sm:mb-8">
            Đánh giá sản phẩm
            <span className="ml-2 text-sm sm:text-base font-normal text-gray-400">({reviews.length})</span>
          </h2>

          {reviews.length === 0 ? (
            <p className="text-gray-500 mb-8">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
          ) : (
            <div className="grid gap-4 mb-8">
              {reviews.map((r) => (
                <div key={r._id} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-800">
                        {r.nguoi_dung_id?.ho_ten || 'Khách hàng'}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1,2,3,4,5].map((s) => (
                          <Star key={s} className={`w-3.5 h-3.5 ${s <= r.diem_danh_gia ? 'fill-orange-400 text-orange-400' : 'text-gray-300'}`} />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString('vi-VN')}</span>
                  </div>
                  <p className="text-gray-700 text-sm mb-2">{r.noi_dung || '(Không có nội dung)'}</p>
                  {r.tra_loi && (
                    <div className="mt-2 ml-4 pl-3 border-l-2 border-orange-300 bg-orange-50 rounded-r-lg py-2 pr-3">
                      <div className="flex items-center gap-1 mb-0.5">
                        <Reply className="w-3 h-3 text-orange-500" />
                        <span className="text-xs font-semibold text-orange-600">{r.nguoi_tra_loi || 'Cửa hàng'}</span>
                        {r.thoi_gian_tra_loi && (
                          <span className="text-xs text-gray-400 ml-1">
                            · {new Date(r.thoi_gian_tra_loi).toLocaleDateString('vi-VN')}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700">{r.tra_loi}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Review form */}
          <div className="border-t pt-6">
            <h3 className="font-semibold text-gray-900 mb-4">Viết đánh giá của bạn</h3>
            {!user ? (
              <div className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200 rounded-xl">
                <LogIn className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <p className="text-sm text-gray-700">
                  Bạn cần{' '}
                  <button onClick={openLogin} className="text-orange-600 font-semibold hover:underline">
                    đăng nhập
                  </button>{' '}
                  để gửi đánh giá.
                </p>
              </div>
            ) : reviewSent ? (
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm">
                ✓ Cảm ơn bạn đã đánh giá!
              </div>
            ) : (
              <form onSubmit={handleReview} className="space-y-4">
                {reviewError && (
                  <p className="text-sm text-red-500">{reviewError}</p>
                )}
                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Điểm đánh giá</label>
                  <div className="flex items-center space-x-2">
                    {[1,2,3,4,5].map((s) => (
                      <button key={s} type="button" onClick={() => setReviewForm((f) => ({ ...f, diem_danh_gia: s }))}>
                        <Star className={`w-6 h-6 transition-colors ${s <= reviewForm.diem_danh_gia ? 'fill-orange-400 text-orange-400' : 'text-gray-300 hover:text-orange-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={reviewForm.noi_dung}
                  onChange={(e) => setReviewForm((f) => ({ ...f, noi_dung: e.target.value }))}
                  placeholder="Chia sẻ nhận xét của bạn về sản phẩm..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 resize-none"
                />
                <button type="submit" className="px-6 py-3 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-medium rounded-full hover:opacity-90 transition-all">
                  Gửi đánh giá
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-6">
          <Link to="/san-pham" className="flex items-center space-x-1 text-orange-600 hover:text-orange-700 font-medium">
            <ChevronLeft className="w-4 h-4" />
            <span>Tiếp tục mua sắm</span>
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  )
}
