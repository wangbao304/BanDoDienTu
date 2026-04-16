import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Search, Menu, X, ShoppingCart, Cpu, ChevronDown, LogOut, User, Package, Bell, ShoppingBag, Star } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api, { sanPhamAPI } from '../services/api'

const LOAI_ICON = {
  don_hang: <ShoppingBag className="w-4 h-4 text-blue-500" />,
  danh_gia: <Star className="w-4 h-4 text-orange-400" />,
  khuyen_mai: <ShoppingCart className="w-4 h-4 text-green-500" />,
  he_thong: <Bell className="w-4 h-4 text-gray-400" />,
}

const NAV_LINKS = [
  { label: 'Trang chủ', to: '/' },
  { label: 'Sản phẩm', to: '/san-pham' },
  { label: 'Danh mục', to: '/san-pham?view=danh-muc' },
  { label: 'Khuyến mãi', to: '/khuyen-mai' },
  { label: 'Blog', to: '/blog' },
]

function getActiveIdx(pathname, search) {
  const fullPath = pathname + search
  const anyQueryActive = NAV_LINKS.some(l => l.to.includes('?') && fullPath === l.to)
  return NAV_LINKS.findIndex((link) => {
    if (link.to.includes('?')) return fullPath === link.to
    if (link.to === '/') return pathname === '/'
    return pathname === link.to && !anyQueryActive
  })
}

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileUserMenuOpen, setMobileUserMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const { tongSoLuong } = useCart()
  const { user, logout, openLogin, openRegister } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const userMenuRef = useRef(null)
  const mobileUserMenuRef = useRef(null)
  const notifRef = useRef(null)
  const searchRef = useRef(null)
  const debounceRef = useRef(null)
  const navBarRef = useRef(null)
  const linkRefs = useRef([])
  const isFirstMeasure = useRef(true)
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false, animate: false })

  const activeIdx = useMemo(
    () => getActiveIdx(location.pathname, location.search),
    [location.pathname, location.search]
  )

  const unreadCount = notifications.filter((n) => !n.da_doc).length

  // Đo và cập nhật vị trí sliding pill sau khi browser paint xong
  useEffect(() => {
    if (activeIdx === -1) {
      setIndicator(prev => ({ ...prev, ready: false }))
      isFirstMeasure.current = true
      return
    }
    const raf = requestAnimationFrame(() => {
      const el = linkRefs.current[activeIdx]
      const container = navBarRef.current
      if (!el || !container) return
      const shouldAnimate = !isFirstMeasure.current
      setIndicator({ left: el.offsetLeft, width: el.offsetWidth, ready: true, animate: shouldAnimate })
      isFirstMeasure.current = false
    })
    return () => cancelAnimationFrame(raf)
  }, [activeIdx])

  const fetchNotifications = useCallback(async () => {
    if (!user) return
    try {
      const res = await api.get('/thong-bao')
      setNotifications(Array.isArray(res.data) ? res.data : [])
    } catch { }
  }, [user])

  // Poll mỗi 30s
  useEffect(() => {
    fetchNotifications()
    if (!user) return
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [fetchNotifications, user])

  // Debounce fetch gợi ý tìm kiếm
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (searchQuery.trim().length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }
    debounceRef.current = setTimeout(async () => {
      setSuggestionsLoading(true)
      try {
        const res = await sanPhamAPI.getAll({ search: searchQuery.trim(), trang_thai: true })
        setSuggestions(res.data.slice(0, 6))
        setShowSuggestions(true)
      } catch {
        setSuggestions([])
      } finally {
        setSuggestionsLoading(false)
      }
    }, 300)
    return () => clearTimeout(debounceRef.current)
  }, [searchQuery])

  const handleSuggestionClick = (sp) => {
    setShowSuggestions(false)
    setSearchQuery('')
    navigate(`/san-pham/${sp._id}`)
  }

  // Đóng dropdowns khi click ra ngoài
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false)
      if (mobileUserMenuRef.current && !mobileUserMenuRef.current.contains(e.target)) setMobileUserMenuOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const markRead = async (notif) => {
    if (!notif.da_doc) {
      try {
        await api.put(`/thong-bao/${notif._id}/doc`)
        setNotifications((prev) => prev.map((n) => n._id === notif._id ? { ...n, da_doc: true } : n))
      } catch { }
    }
    if (notif.lien_ket) {
      navigate(notif.lien_ket)
      setNotifOpen(false)
    }
  }

  const markAllRead = async () => {
    try {
      await api.put('/thong-bao/doc-tat-ca')
      setNotifications((prev) => prev.map((n) => ({ ...n, da_doc: true })))
    } catch { }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/san-pham?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setShowSuggestions(false)
      setMobileOpen(false)
    }
  }

  const handleLogout = () => {
    logout()
    setUserMenuOpen(false)
  }

  // Lấy chữ cái đầu tên để hiển thị avatar
  const initials = user?.ho_ten
    ? user.ho_ten.split(' ').slice(-2).map((w) => w[0].toUpperCase()).join('')
    : ''

  return (
    <>
    <header className="fixed w-full left-0 top-0 z-50 backdrop-blur-2xl bg-white/40 border-b border-white/20 shadow-[0_1px_24px_0_rgba(0,0,0,0.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        <nav className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-xl rotate-3 group-hover:rotate-6 transition-transform flex items-center justify-center">
                <Cpu className="w-5 h-5 text-white absolute" />
              </div>
              <div className="absolute inset-0 w-10 h-10 bg-gradient-to-tr from-orange-300 to-cyan-300 rounded-xl -rotate-6 group-hover:-rotate-3 transition-transform opacity-60"></div>
            </div>
            <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-orange-600 to-cyan-600 bg-clip-text text-transparent">
              TechParts
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center">
            <div
              ref={navBarRef}
              className="relative flex items-center bg-gray-900/10 backdrop-blur-sm border border-gray-900/5 rounded-full px-1.5 py-1.5 gap-0.5"
            >
              {/* Sliding pill indicator */}
              <span
                className="absolute rounded-full bg-white shadow-sm pointer-events-none"
                style={{
                  left: indicator.left,
                  width: indicator.width,
                  top: 6,
                  bottom: 6,
                  opacity: indicator.ready ? 1 : 0,
                  transition: indicator.animate
                    ? 'left 0.3s cubic-bezier(0.4,0,0.2,1), width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.2s'
                    : 'opacity 0.2s',
                }}
              />
              {NAV_LINKS.map((link, idx) => (
                <Link
                  key={link.label}
                  to={link.to}
                  ref={(el) => (linkRefs.current[idx] = el)}
                  className={`relative z-10 px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors duration-200
                    ${idx === activeIdx
                      ? 'text-orange-600'
                      : 'text-gray-700 hover:text-gray-900'
                    }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-3">
            {/* Search */}
            <form onSubmit={handleSearch} className="hidden sm:flex items-center">
              <div className="relative" ref={searchRef}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                  placeholder="Tìm linh kiện..."
                  className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-full focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 w-44 focus:w-56 transition-all"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />

                {/* Dropdown gợi ý */}
                {showSuggestions && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden min-w-[280px]">
                    {suggestionsLoading ? (
                      <div className="px-4 py-3 text-sm text-gray-400 text-center">Đang tìm...</div>
                    ) : suggestions.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-gray-400 text-center">Không tìm thấy sản phẩm</div>
                    ) : (
                      <>
                        {suggestions.map((sp) => (
                          <button
                            key={sp._id}
                            type="button"
                            onClick={() => handleSuggestionClick(sp)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-orange-50 transition-colors text-left"
                          >
                            <div className="w-9 h-9 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                              {sp.hinh_anh
                                ? <img src={sp.hinh_anh} alt={sp.ten_san_pham} className="w-full h-full object-cover" />
                                : <span className="w-full h-full flex items-center justify-center text-gray-300 text-base">📦</span>
                              }
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800 truncate">{sp.ten_san_pham}</p>
                              <p className="text-xs text-orange-500 font-semibold">{formatPrice(sp.gia_ban)}</p>
                            </div>
                          </button>
                        ))}
                        <button
                          type="submit"
                          className="w-full px-4 py-2.5 text-sm text-orange-600 font-medium hover:bg-orange-50 border-t border-gray-100 transition-colors text-left"
                        >
                          Xem tất cả kết quả cho "{searchQuery}"
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </form>

            {/* Notification Bell — chỉ hiện khi đã đăng nhập */}
            {user && (
              <div className="relative hidden sm:block" ref={notifRef}>
                <button
                  onClick={() => { setNotifOpen((v) => !v); if (!notifOpen) fetchNotifications() }}
                  className="relative p-2 hover:bg-orange-100 rounded-lg transition-colors group"
                >
                  <Bell className="w-5 h-5 text-gray-600 group-hover:text-orange-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden animate-scale-in">
                    {/* Header dropdown */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                      <span className="font-semibold text-gray-900 text-sm">Thông báo</span>
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-xs text-orange-500 hover:text-orange-600 font-medium">
                          Đọc tất cả
                        </button>
                      )}
                    </div>

                    {/* List */}
                    <div className="max-h-[360px] overflow-y-auto divide-y divide-gray-50">
                      {notifications.length === 0 ? (
                        <div className="py-10 text-center">
                          <Bell className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                          <p className="text-sm text-gray-400">Chưa có thông báo nào</p>
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n._id}
                            onClick={() => markRead(n)}
                            className={`w-full text-left flex items-start gap-3 px-4 py-3 hover:bg-orange-50 transition-colors ${!n.da_doc ? 'bg-orange-50/60' : ''}`}
                          >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${!n.da_doc ? 'bg-orange-100' : 'bg-gray-100'}`}>
                              {LOAI_ICON[n.loai] || LOAI_ICON['he_thong']}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm leading-snug ${!n.da_doc ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                                {n.tieu_de}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.noi_dung}</p>
                              <p className="text-[10px] text-gray-400 mt-1">
                                {new Date(n.createdAt).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                            {!n.da_doc && <span className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0 mt-2" />}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Cart */}
            <Link to="/gio-hang" className="relative p-2 hover:bg-orange-100 rounded-lg transition-colors group">
              <ShoppingCart className="w-5 h-5 text-gray-600 group-hover:text-orange-600" />
              {tongSoLuong > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {tongSoLuong > 99 ? '99+' : tongSoLuong}
                </span>
              )}
            </Link>

            {/* User icon — hiển thị trên mobile, ẩn trên sm trở lên (sm đã có avatar dropdown) */}
            <div className="relative sm:hidden" ref={mobileUserMenuRef}>
              <button
                onClick={() => {
                  if (!user) { openLogin(); return }
                  setMobileUserMenuOpen(v => !v)
                }}
                className="relative p-2 hover:bg-orange-100 rounded-lg transition-colors group"
              >
                {user ? (
                  <div className="w-6 h-6 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-full flex items-center justify-center text-white text-[10px] font-bold">
                    {initials}
                  </div>
                ) : (
                  <User className="w-5 h-5 text-gray-600 group-hover:text-orange-600" />
                )}
              </button>

              {mobileUserMenuOpen && user && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 animate-scale-in z-50">
                  {/* User info */}
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="font-semibold text-gray-900 text-sm truncate">{user.ho_ten}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  {/* Menu items */}
                  <Link
                    to="/tai-khoan"
                    onClick={() => setMobileUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  >
                    <User className="w-4 h-4 flex-shrink-0" />
                    <span>Chỉnh sửa thông tin</span>
                  </Link>
                  <Link
                    to="/tai-khoan?tab=donhang"
                    onClick={() => setMobileUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  >
                    <Package className="w-4 h-4 flex-shrink-0" />
                    <span>Đơn hàng của tôi</span>
                  </Link>
                  <div className="border-t border-gray-100 mt-1 pt-1">
                    <button
                      onClick={() => { handleLogout(); setMobileUserMenuOpen(false) }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4 flex-shrink-0" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Auth area */}
            {user ? (
              /* ── Đã đăng nhập: Avatar + dropdown ── */
              <div className="relative hidden sm:block" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center space-x-2 pl-1 pr-3 py-1 rounded-full hover:bg-orange-50 border border-transparent hover:border-orange-200 transition-all"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {initials}
                  </div>
                  <span className="text-sm font-medium text-gray-700 max-w-[100px] truncate">
                    {user.ho_ten.split(' ').pop()}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 animate-scale-in z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-semibold text-gray-900 text-sm truncate">{user.ho_ten}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      <span className="mt-1 inline-block px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full font-medium capitalize">
                        {user.vai_tro}
                      </span>
                    </div>
                    <Link
                      to="/tai-khoan?tab=donhang"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                    >
                      <Package className="w-4 h-4" />
                      <span>Đơn hàng của tôi</span>
                    </Link>
                    <Link
                      to="/tai-khoan"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span>Thông tin tài khoản</span>
                    </Link>
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* ── Chưa đăng nhập: nút Đăng nhập ── */
              <div className="hidden sm:flex items-center space-x-2">
                <button
                  onClick={openRegister}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-orange-600 transition-colors"
                >
                  Đăng ký
                </button>
                <button
                  onClick={openLogin}
                  className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-medium rounded-full hover:from-orange-600 hover:to-cyan-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl text-sm"
                >
                  Đăng nhập
                </button>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className="lg:hidden p-2 hover:bg-orange-100 rounded-lg transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5 text-gray-600" /> : <Menu className="w-5 h-5 text-gray-600" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden pb-4 space-y-1 animate-slide-up">
            <form onSubmit={handleSearch} className="px-4 py-2">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm linh kiện..."
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-full focus:outline-none focus:border-orange-400"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </form>

            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="block px-4 py-2 text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-2 px-4 space-y-2">
              {user ? (
                <>
                  <div className="flex items-center space-x-3 py-2">
                    <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {initials}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{user.ho_ten}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => { handleLogout(); setMobileOpen(false) }}
                    className="w-full flex items-center justify-center space-x-2 px-5 py-2.5 border-2 border-red-200 text-red-600 font-medium rounded-full text-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => { openLogin(); setMobileOpen(false) }}
                    className="w-full px-5 py-2.5 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-medium rounded-full text-sm"
                  >
                    Đăng nhập
                  </button>
                  <button
                    onClick={() => { openRegister(); setMobileOpen(false) }}
                    className="w-full px-5 py-2.5 border-2 border-gray-200 text-gray-700 font-medium rounded-full text-sm"
                  >
                    Đăng ký
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
    <div className="h-16 sm:h-20 flex-shrink-0" aria-hidden="true"></div>
    </>
  )
}
