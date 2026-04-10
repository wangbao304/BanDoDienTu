import { useState } from 'react'
import { Tag, Percent, Package } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { khuyenMaiAPI } from '../services/api'

const dotColors = ['bg-orange-400', 'bg-blue-400', 'bg-green-400', 'bg-purple-400', 'bg-pink-400', 'bg-yellow-400', 'bg-cyan-400', 'bg-red-400']

export default function Sidebar({ categories = [] }) {
  const [maCode, setMaCode] = useState('')
  const [couponResult, setCouponResult] = useState(null)
  const [couponError, setCouponError] = useState('')
  const navigate = useNavigate()

  const handleKiemTra = async (e) => {
    e.preventDefault()
    setCouponResult(null)
    setCouponError('')
    try {
      const res = await khuyenMaiAPI.kiemTra(maCode)
      setCouponResult(res.data)
    } catch {
      setCouponError('Mã không hợp lệ hoặc đã hết hạn.')
    }
  }

  return (
    <aside className="lg:col-span-1">
      <div className="sticky top-24 space-y-8">
        {/* Danh mục */}
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <Tag className="w-5 h-5 text-orange-500" />
            <span>Danh mục</span>
          </h3>
          {categories.length === 0 ? (
            <p className="text-sm text-gray-500">Chưa có danh mục.</p>
          ) : (
            <div className="space-y-3">
              {categories.map((cat, idx) => (
                <button
                  key={cat._id}
                  onClick={() => navigate(`/san-pham?danh_muc=${cat._id}`)}
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${dotColors[idx % dotColors.length]}`}></div>
                    <span className="text-gray-700 group-hover:text-orange-600 transition-colors font-medium text-sm">
                      {cat.ten_danh_muc}
                    </span>
                  </div>
                  <Package className="w-3.5 h-3.5 text-gray-400 group-hover:text-orange-400" />
                </button>
              ))}
            </div>
          )}
          <Link
            to="/san-pham"
            className="mt-4 block text-center text-sm text-orange-600 hover:text-orange-700 font-medium"
          >
            Xem tất cả sản phẩm →
          </Link>
        </div>

        {/* Kiểm tra mã khuyến mãi */}
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <Percent className="w-5 h-5 text-orange-500" />
            <span>Mã Khuyến Mãi</span>
          </h3>
          <form onSubmit={handleKiemTra} className="space-y-3">
            <input
              type="text"
              value={maCode}
              onChange={(e) => setMaCode(e.target.value.toUpperCase())}
              placeholder="Nhập mã coupon..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 font-mono"
              required
            />
            <button
              type="submit"
              className="w-full px-4 py-2.5 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-medium rounded-xl hover:from-orange-600 hover:to-cyan-600 transition-all text-sm"
            >
              Kiểm tra mã
            </button>
          </form>
          {couponResult && (
            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-xl text-sm">
              <p className="font-semibold text-green-700">{couponResult.ten_khuyen_mai}</p>
              <p className="text-green-600">
                Giảm {couponResult.loai_giam === 'phan_tram' ? `${couponResult.gia_tri_giam}%` : `${Number(couponResult.gia_tri_giam).toLocaleString('vi-VN')}đ`}
              </p>
            </div>
          )}
          {couponError && (
            <p className="mt-3 text-sm text-red-500">{couponError}</p>
          )}
        </div>

        {/* Banner khuyến mãi */}
        <div className="bg-gradient-to-br from-orange-500 to-cyan-500 rounded-2xl p-6 text-white shadow-xl">
          <h3 className="text-xl font-bold mb-3">Ưu đãi đặc biệt</h3>
          <p className="text-white/90 mb-6 leading-relaxed text-sm">
            Đặt hàng ngay hôm nay — Miễn phí vận chuyển cho đơn từ 500.000đ và nhận ưu đãi hấp dẫn.
          </p>
          <Link
            to="/khuyen-mai"
            className="block w-full text-center px-4 py-3 bg-white text-orange-600 font-semibold rounded-xl hover:bg-gray-50 transition-all transform hover:scale-105 text-sm"
          >
            Xem khuyến mãi
          </Link>
          <p className="text-xs text-white/70 mt-4 text-center">
            Hàng nghìn linh kiện sẵn kho
          </p>
        </div>
      </div>
    </aside>
  )
}
