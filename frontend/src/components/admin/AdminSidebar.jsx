import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, ShoppingBag, Package, Users, FileText, Monitor, BarChart2, Tag, Inbox, Star, Settings, X } from 'lucide-react'

const NAV = [
  { icon: Home, label: 'Tổng quan', to: '/admin' },
  { icon: ShoppingBag, label: 'Đơn hàng', to: '/admin/don-hang', badge: '46' },
  { icon: Package, label: 'Sản phẩm', to: '/admin/san-pham' },
  { icon: Users, label: 'Khách hàng', to: '/admin/khach-hang' },
  { icon: Star, label: 'Đánh giá', to: '/admin/danh-gia' },
  { icon: Inbox, label: 'Báo cáo NV', to: '/admin/bao-cao' },
  { icon: FileText, label: 'Nội dung', to: '/admin/noi-dung' },
  { icon: Monitor, label: 'Cửa hàng online', to: '/admin/cua-hang' },
]
const NAV_SUB_TITLE = 'Tài chính'
const NAV_SUB = [
  { label: 'Hóa đơn', to: '/admin/hoa-don' },
  { label: 'Giao dịch', to: '/admin/giao-dich' },
]
const NAV_BOTTOM = [
  { icon: BarChart2, label: 'Phân tích', to: '/admin/phan-tich' },
  { icon: Tag, label: 'Khuyến mãi', to: '/admin/khuyen-mai' },
  { icon: Settings, label: 'Cài đặt', to: '/admin/cai-dat' },
]

function NavItem({ icon: Icon, label, to, badge, onClose }) {
  const { pathname } = useLocation()
  const active = pathname === to
  return (
    <Link
      to={to}
      onClick={onClose}
      className={`flex items-center gap-[9px] px-[10px] py-2 rounded-[7px] cursor-pointer mb-px text-[13px] transition-all duration-150 ${
        active
          ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-medium shadow-sm'
          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/60 hover:text-gray-900 dark:hover:text-gray-100 hover:translate-x-0.5'
      }`}
    >
      <Icon size={15} className="flex-shrink-0" />
      {label}
      {badge && (
        <span className="ml-auto bg-blue-600 dark:bg-blue-500 text-white text-[10px] font-semibold px-[6px] rounded-full leading-[1.6]">
          {badge}
        </span>
      )}
    </Link>
  )
}

function SubNavItem({ label, to, onClose }) {
  const { pathname } = useLocation()
  const active = pathname === to
  return (
    <Link
      to={to}
      onClick={onClose}
      className={`flex items-center px-[10px] py-[6px] pl-6 rounded-[7px] cursor-pointer mb-px text-xs transition-all duration-150 ${
        active
          ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-medium'
          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/60 hover:text-gray-900 dark:hover:text-gray-100'
      }`}
    >
      {label}
    </Link>
  )
}

export default function AdminSidebar() {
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
          <div className="w-[30px] h-[30px] bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg width="17" height="17" viewBox="0 0 20 20" fill="white">
              <path d="M3 3h14a1 1 0 010 2H3a1 1 0 010-2zm0 6h14a1 1 0 010 2H3a1 1 0 010-2zm0 6h8a1 1 0 010 2H3a1 1 0 010-2z" />
            </svg>
          </div>
          <span className="text-[15px] font-semibold text-gray-900 dark:text-gray-100 flex-1">Quản trị</span>
          <button onClick={close} className="md:hidden w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <X size={15} className="text-gray-400" />
          </button>
        </div>

        {/* Nav */}
        <nav className="p-[10px] flex-1">
          {NAV.map(item => <NavItem key={item.to} {...item} onClose={close} />)}
          <div className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-[0.7px] px-[10px] pt-[10px] pb-1">
            {NAV_SUB_TITLE}
          </div>
          {NAV_SUB.map(item => <SubNavItem key={item.to} {...item} onClose={close} />)}
          {NAV_BOTTOM.map(item => <NavItem key={item.to} {...item} onClose={close} />)}
        </nav>

        {/* Footer */}
        <div className="p-3">
          <Link to="/admin/cai-dat" onClick={close} className="flex items-center gap-[9px] px-[6px] py-2 border-t border-gray-100 dark:border-gray-700/60 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-[11px] font-semibold text-blue-600 dark:text-blue-400 flex-shrink-0">
              QT
            </div>
            <div>
              <div className="text-xs font-medium text-gray-800 dark:text-gray-200">Quản trị viên</div>
              <div className="text-[11px] text-gray-400 dark:text-gray-500">Cài đặt tài khoản</div>
            </div>
          </Link>
        </div>
      </aside>
    </>
  )
}
