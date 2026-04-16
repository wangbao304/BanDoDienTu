import { useState, useRef, useEffect } from 'react'
import { Search, Sun, Moon, Bell, LogOut, User, ChevronDown, Menu } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function AdminTopbar() {
  const onToggleSidebar = () => window.dispatchEvent(new Event('toggle-sidebar'))
  const { dark, toggle } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  const initials = user?.ho_ten
    ? user.ho_ten.split(' ').slice(-2).map(w => w[0]).join('').toUpperCase()
    : 'QT'

  return (
    <header className="admin-topbar bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-3 md:px-6 h-[54px] flex items-center gap-2 md:gap-[14px] flex-shrink-0 transition-colors duration-200">
      {/* Hamburger — chỉ hiện trên mobile */}
      <button
        onClick={onToggleSidebar}
        className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
        aria-label="Mở menu"
      >
        <Menu size={18} className="text-gray-500 dark:text-gray-400" />
      </button>

      {/* Search bar — ẩn trên mobile */}
      <div className="hidden md:flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 h-9 w-[280px] transition-colors duration-200">
        <Search size={13} className="text-gray-400 dark:text-gray-500" />
        <input
          type="text"
          placeholder="Tìm kiếm..."
          className="border-none bg-transparent outline-none text-[13px] text-gray-500 dark:text-gray-300 w-full placeholder-gray-400 dark:placeholder-gray-600"
        />
        <span className="text-[10px] text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded px-[5px] py-px transition-colors duration-200">⌘K</span>
      </div>

      {/* Tên trang — hiện trên mobile thay cho search */}
      <span className="md:hidden text-sm font-semibold text-gray-800 dark:text-gray-100 flex-1 truncate">
        TechParts
      </span>

      <div className="ml-auto flex items-center gap-2 md:gap-[10px]">
        {/* Dark mode toggle */}
        <button
          onClick={toggle}
          className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
          title={dark ? 'Chế độ sáng' : 'Chế độ tối'}
        >
          {dark
            ? <Sun size={15} className="text-amber-400" />
            : <Moon size={15} className="text-gray-400" />
          }
        </button>

        {/* Bell */}
        <button className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 relative">
          <Bell size={15} className="text-gray-400 dark:text-gray-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-800" />
        </button>

        {/* Avatar + dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
          >
            <div className="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-orange-400 to-cyan-400 flex items-center justify-center text-xs font-semibold text-white">
              {initials}
            </div>
            <ChevronDown size={13} className={`hidden md:block text-gray-400 transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-[10px] shadow-lg z-50 overflow-hidden">
              {/* Info */}
              <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">{user?.ho_ten ?? 'Quản trị viên'}</p>
                <p className="text-[11px] text-gray-400 truncate">{user?.email ?? ''}</p>
              </div>
              {/* Actions */}
              <div className="py-1">
                <button
                  onClick={() => { setMenuOpen(false) }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left"
                >
                  <User size={13} /> Thông tin tài khoản
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-left"
                >
                  <LogOut size={13} /> Đăng xuất
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
