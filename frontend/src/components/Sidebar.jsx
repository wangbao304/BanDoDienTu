import { Tag, Package } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

export default function Sidebar({ categories = [] }) {
  const navigate = useNavigate()

  return (
    <aside className="lg:col-span-1">
      <div className="sticky top-24 space-y-8">
        {/* Danh mục */}
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <Tag className="w-5 h-5 text-primary-500" />
            <span>Danh mục</span>
          </h3>
          {categories.length === 0 ? (
            <p className="text-sm text-gray-500">Chưa có danh mục.</p>
          ) : (
            <div className="space-y-3">
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => navigate(`/san-pham?danh_muc=${cat._id}`)}
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-primary-400"></div>
                    <span className="text-gray-700 group-hover:text-primary-600 transition-colors font-medium text-sm">
                      {cat.ten_danh_muc}
                    </span>
                  </div>
                  <Package className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary-400" />
                </button>
              ))}
            </div>
          )}
          <Link
            to="/san-pham"
            className="mt-4 block text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            Xem tất cả sản phẩm →
          </Link>
        </div>
      </div>
    </aside>
  )
}
