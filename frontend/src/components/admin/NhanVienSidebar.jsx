import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, ShoppingBag, Package, FileBarChart2, Zap, Star, X } from 'lucide-react'

const NAV = [
  { icon: Home,           label: 'Tổng quan', to: '/nhan-vien' },
  { icon: ShoppingBag,    label: 'Đơn hàng',  to: '/nhan-vien/don-hang' },
  { icon: Package,        label: 'Sản phẩm',  to: '/nhan-vien/san-pham' },
  { icon: Star,           label: 'Đánh giá',  to: '/nhan-vien/danh-gia' },
  { icon: FileBarChart2,  label: 'Báo cáo',   to: '/nhan-vien/bao-cao', badge: null },
]

function NavItem({ icon: Icon, label, to, badge, onClose }) {
  const { pathname } = useLocation()
  const active = pathname === to || (to !== '/nhan-vien' && pathname.startsWith(to))
  return (
    <Link
      to={to}
      onClick={onClose}
      className={`flex items-center gap-[9px] px-[10px] py-2 rounded-[7px] cursor-pointer mb-px text-[13px] transition-all duration-150 ${
        active
          ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-medium shadow-sm'
          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/60 hover:text-gray-900 dark:hover:text-gray-100 hover:translate-x-0.5'
      }`}
    >
      <Icon size={15} className="flex-shrink-0" />
      {label}
      {badge && (
        <span className="ml-auto bg-indigo-600 dark:bg-indigo-500 text-white text-[10px] font-semibold px-[6px] rounded-full leading-[1.6]">
          {badge}
        </span>
      )}
    </Link>
  )
}

export default function NhanVienSidebar() {
  const [open, setOpen] = useState(false)

  // Lắng nghe sự kiện toggle từ AdminTopbar — hoạt động trên mọi trang
  useEffect(() => {
    const handler = () => setOpen(v => !v)
    window.addEventListener('toggle-sidebar', handler)
    return () => window.removeEventListener('toggle-sidebar', handler)
  }, [])

  // Đóng sidebar khi resize lên desktop
  useEffect(() => {
    const handler = () => { if (window.innerWidth >= 768) setOpen(false) }
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  const close = () => setOpen(false)

  return (
    <>
      {/* Overlay backdrop — mobile only */}
      {open && (
        <div className="fixed inset-0 bg-black/40 z-30 md:hidden" onClick={close} />
      )}

      <aside
        className={`
          fixed md:static inset-y-0 left-0 z-40 md:z-auto
          admin-sidebar bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700
          flex flex-col h-screen overflow-y-auto flex-shrink-0 transition-all duration-300 ease-in-out
          ${open ? 'translate-x-0 shadow-2xl md:shadow-none' : '-translate-x-full md:translate-x-0'}
        `}
        style={{ width: 220, minWidth: 220 }}
      >
        {/* Logo + nút đóng mobile */}
        <div className="flex items-center gap-[10px] px-4 py-[18px] border-b border-gray-100 dark:border-gray-700/60">
          <div className="w-[30px] h-[30px] rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#4f46e5,#6366f1)' }}>
            <svg width="17" height="17" viewBox="0 0 20 20" fill="white">
              <circle cx="10" cy="7" r="3.5" />
              <path d="M3 17c0-3.866 3.134-7 7-7s7 3.134 7 7" strokeWidth="1.5" stroke="white" fill="none" />
            </svg>
          </div>
          <div className="flex-1">
            <span className="text-[14px] font-semibold text-gray-900 dark:text-gray-100 block leading-tight">Nhân viên</span>
            <span className="text-[10px] text-gray-400 dark:text-gray-500">Workspace</span>
          </div>
          <button onClick={close} className="md:hidden w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <X size={15} className="text-gray-400" />
          </button>
        </div>

        {/* Nav */}
        <nav className="p-[10px] flex-1">
          {NAV.map(item => <NavItem key={item.to} {...item} onClose={close} />)}
        </nav>

        {/* Footer */}
        <div className="p-3">
          <div className="flex items-center gap-[9px] px-[6px] py-2 border-t border-gray-100 dark:border-gray-700/60 mb-[10px] cursor-pointer hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 flex-shrink-0">
              NV
            </div>
            <div>
              <div className="text-xs font-medium text-gray-800 dark:text-gray-200">Nhân viên</div>
              <div className="text-[11px] text-gray-400 dark:text-gray-500">Tài khoản của tôi</div>
            </div>
          </div>
          <div className="rounded-xl p-[14px] text-white" style={{ background: 'linear-gradient(135deg,#4338ca 0%,#6366f1 100%)' }}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-[10px]" style={{ background: 'rgba(255,255,255,0.15)' }}>
              <Zap size={16} color="white" />
            </div>
            <h4 className="text-xs font-semibold mb-1">Gửi báo cáo nhanh!</h4>
            <p className="text-[11px] leading-[1.4] mb-[10px]" style={{ opacity: 0.75 }}>
              Phản ánh vấn đề hoặc đề xuất đến quản lý.
            </p>
            <Link to="/nhan-vien/bao-cao" onClick={close}
              className="block w-full bg-white text-indigo-600 rounded-[7px] py-[7px] text-[11px] font-semibold hover:bg-indigo-50 transition-colors text-center">
              Tạo báo cáo
            </Link>
          </div>
        </div>
      </aside>
    </>
  )
}
