import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  User, Lock, Package, CheckCircle, AlertCircle,
  Eye, EyeOff, Phone, MapPin, Mail, Edit2, Save, X,
  Clock, Truck, CheckCheck, XCircle, ChevronRight
} from 'lucide-react'
import Footer from '../components/Footer'
import { useAuth } from '../context/AuthContext'
import { donHangAPI } from '../services/api'
import { formatDateTime, formatVND } from '../utils/format'

const trangThaiConfig = {
  cho_thanh_toan: { label: 'Chờ thanh toán', icon: Clock, color: 'bg-pink-100 text-pink-700 border-pink-200' },
  cho_xac_nhan: { label: 'Chờ xác nhận', icon: Clock,      color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  dang_giao:    { label: 'Đang giao',    icon: Truck,      color: 'bg-blue-100 text-blue-700 border-blue-200'       },
  da_giao:      { label: 'Đã giao',      icon: CheckCheck, color: 'bg-green-100 text-green-700 border-green-200'    },
  huy:          { label: 'Đã hủy',       icon: XCircle,    color: 'bg-red-100 text-red-700 border-red-200'          },
}

// Khách chỉ hủy được khi shop chưa giao (khớp CO_THE_HUY ở backend)
const CO_THE_HUY = ['cho_thanh_toan', 'cho_xac_nhan']

// ── Avatar chữ cái đầu ───────────────────────────────────────────────────────
function Avatar({ name, size = 'lg' }) {
  const initials = name
    ? name.split(' ').slice(-2).map(w => w[0].toUpperCase()).join('')
    : '?'
  const sz = size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-10 h-10 text-sm'
  return (
    <div className={`${sz} bg-primary-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}>
      {initials}
    </div>
  )
}

// ── Tab: Thông tin cá nhân ───────────────────────────────────────────────────
function TabThongTin({ user, updateUser }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    ho_ten: user.ho_ten || '',
    so_dien_thoai: user.so_dien_thoai || '',
    dia_chi: user.dia_chi || '',
  })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState(null) // { type: 'success'|'error', text }

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg(null)
    try {
      await updateUser(user._id, form)
      setMsg({ type: 'success', text: 'Cập nhật thông tin thành công!' })
      setEditing(false)
    } catch {
      setMsg({ type: 'error', text: 'Có lỗi xảy ra. Vui lòng thử lại.' })
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setForm({ ho_ten: user.ho_ten || '', so_dien_thoai: user.so_dien_thoai || '', dia_chi: user.dia_chi || '' })
    setEditing(false)
    setMsg(null)
  }

  return (
    <div className="space-y-6">
      {/* Profile header */}
      <div className="bg-primary-600 rounded-2xl p-6 text-white flex items-center gap-5">
        <Avatar name={user.ho_ten} size="lg" />
        <div className="min-w-0">
          <h2 className="text-xl font-bold truncate">{user.ho_ten}</h2>
          <p className="text-white/80 text-sm">{user.email}</p>
          <span className="mt-1.5 inline-block px-2.5 py-0.5 bg-white/20 border border-white/30 rounded-full text-xs font-medium capitalize">
            {user.vai_tro}
          </span>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="ml-auto flex-shrink-0 flex items-center gap-1.5 px-4 py-2 bg-white/20 hover:bg-white/30 border border-white/30 rounded-full text-sm font-medium transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Chỉnh sửa
          </button>
        )}
      </div>

      {/* Alert */}
      {msg && (
        <div className={`flex items-center gap-2 p-3.5 rounded-xl border text-sm ${msg.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
          {msg.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
          {msg.text}
        </div>
      )}

      {/* Form / Display */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Thông tin cá nhân</h3>
          {editing && (
            <span className="text-xs text-primary-600 font-medium">Đang chỉnh sửa...</span>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="p-6 space-y-5">
            {[
              { name: 'ho_ten', label: 'Họ và tên', icon: User, type: 'text', placeholder: 'Nguyễn Văn A' },
              { name: 'so_dien_thoai', label: 'Số điện thoại', icon: Phone, type: 'tel', placeholder: '0901234567' },
              { name: 'dia_chi', label: 'Địa chỉ', icon: MapPin, type: 'text', placeholder: 'Số nhà, đường, quận, thành phố' },
            ].map(({ name, label, icon: Icon, type, placeholder }) => (
              <div key={name}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={type}
                    value={form[name]}
                    onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
                  />
                </div>
              </div>
            ))}

            {/* Email chỉ đọc */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full pl-10 pr-4 py-3 border border-gray-100 bg-gray-50 text-gray-400 rounded-xl text-sm cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Email không thể thay đổi</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-full hover:bg-primary-700 transition-all disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-2 px-6 py-2.5 border border-gray-200 text-gray-600 rounded-full hover:bg-gray-50 transition-all"
              >
                <X className="w-4 h-4" />
                Hủy
              </button>
            </div>
          </form>
        ) : (
          <div className="divide-y divide-gray-50">
            {[
              { label: 'Họ và tên', value: user.ho_ten, icon: User },
              { label: 'Email', value: user.email, icon: Mail },
              { label: 'Số điện thoại', value: user.so_dien_thoai || '—', icon: Phone },
              { label: 'Địa chỉ', value: user.dia_chi || '—', icon: MapPin },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-start gap-4 px-6 py-4">
                <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-primary-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="text-sm font-medium text-gray-900 break-words">{value}</p>
                </div>
              </div>
            ))}
            <div className="flex items-start gap-4 px-6 py-4">
              <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-primary-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Vai trò</p>
                <span className="inline-block px-2.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded-full capitalize">
                  {user.vai_tro}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Tab: Đổi mật khẩu ───────────────────────────────────────────────────────
function TabMatKhau({ user, updateUser }) {
  const [form, setForm] = useState({ hien_tai: '', moi: '', xac_nhan: '' })
  const [show, setShow] = useState({ hien_tai: false, moi: false, xac_nhan: false })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState(null)

  const strength = form.moi.length === 0 ? 0 : form.moi.length < 6 ? 1 : form.moi.length < 10 ? 2 : 3
  const strengthLabel = ['', 'Yếu', 'Trung bình', 'Mạnh']
  const strengthColor = ['', 'bg-red-400', 'bg-yellow-400', 'bg-green-400']

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMsg(null)
    if (form.moi !== form.xac_nhan) { setMsg({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' }); return }
    if (form.moi.length < 6) { setMsg({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 6 ký tự.' }); return }
    setLoading(true)
    try {
      // Verify mật khẩu hiện tại bằng cách thử đăng nhập
      const { default: api } = await import('../services/api')
      await api.post('/nguoi-dung/dang-nhap', { email: user.email, mat_khau: form.hien_tai })
      await updateUser(user._id, { mat_khau: form.moi })
      setMsg({ type: 'success', text: 'Đổi mật khẩu thành công!' })
      setForm({ hien_tai: '', moi: '', xac_nhan: '' })
    } catch (err) {
      const text = err.response?.status === 401
        ? 'Mật khẩu hiện tại không đúng.'
        : 'Có lỗi xảy ra. Vui lòng thử lại.'
      setMsg({ type: 'error', text })
    } finally {
      setLoading(false)
    }
  }

  const Field = ({ name, label, placeholder }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type={show[name] ? 'text' : 'password'}
          value={form[name]}
          onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
          placeholder={placeholder}
          required
          className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
        />
        <button type="button" onClick={() => setShow(s => ({ ...s, [name]: !s[name] }))}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
          {show[name] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )

  return (
    <div className="max-w-lg">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Đổi mật khẩu</h3>
          <p className="text-xs text-gray-500 mt-0.5">Mật khẩu mới phải có ít nhất 6 ký tự</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {msg && (
            <div className={`flex items-center gap-2 p-3.5 rounded-xl border text-sm ${msg.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
              {msg.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
              {msg.text}
            </div>
          )}

          <Field name="hien_tai" label="Mật khẩu hiện tại" placeholder="••••••••" />

          <div>
            <Field name="moi" label="Mật khẩu mới" placeholder="Ít nhất 6 ký tự" />
            {form.moi && (
              <div className="mt-2 space-y-1">
                <div className="flex gap-1">
                  {[1, 2, 3].map(l => (
                    <div key={l} className={`h-1 flex-1 rounded-full transition-colors ${strength >= l ? strengthColor[strength] : 'bg-gray-200'}`} />
                  ))}
                </div>
                <p className="text-xs text-gray-500">Độ mạnh: <span className="font-medium">{strengthLabel[strength]}</span></p>
              </div>
            )}
          </div>

          <div>
            <Field name="xac_nhan" label="Xác nhận mật khẩu mới" placeholder="Nhập lại mật khẩu mới" />
            {form.xac_nhan && form.xac_nhan !== form.moi && (
              <p className="text-xs text-red-500 mt-1">Mật khẩu không khớp</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-all disabled:opacity-60"
          >
            {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
          </button>
        </form>
      </div>
    </div>
  )
}

// ── Tab: Lịch sử đơn hàng ───────────────────────────────────────────────────
function TabDonHang({ userId }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!userId) return
    donHangAPI.getAll({ nguoi_dung_id: userId })
      .then(res => setOrders(Array.isArray(res.data) ? res.data : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [userId])

  const [huyingId, setHuyingId] = useState(null)
  const handleHuy = async (order) => {
    if (!window.confirm(`Hủy đơn ${order.ma_don_hang}?`)) return
    setHuyingId(order._id)
    try {
      const { data } = await donHangAPI.huy(order._id)
      setOrders(list => list.map(o => (o._id === order._id ? { ...o, trang_thai: data.trang_thai } : o)))
    } catch (err) {
      alert(err.response?.data?.message || 'Không hủy được đơn. Vui lòng thử lại.')
    } finally {
      setHuyingId(null)
    }
  }

  if (loading) return (
    <div className="space-y-4">
      {[1,2,3].map(i => <div key={i} className="bg-white rounded-2xl h-24 animate-pulse shadow-sm border border-gray-100" />)}
    </div>
  )

  if (orders.length === 0) return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
      <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
      <p className="text-lg font-semibold text-gray-500 mb-2">Chưa có đơn hàng nào</p>
      <p className="text-sm text-gray-400 mb-6">Hãy mua sắm và quay lại đây theo dõi đơn hàng của bạn</p>
      <button onClick={() => navigate('/san-pham')}
        className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-full text-sm">
        Xem sản phẩm
      </button>
    </div>
  )

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">Tổng <span className="font-semibold text-gray-900">{orders.length}</span> đơn hàng</p>

      {orders.map(order => {
        const cfg = trangThaiConfig[order.trang_thai] || trangThaiConfig.cho_xac_nhan
        const Icon = cfg.icon
        const isOpen = expanded === order._id

        return (
          <div key={order._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Header row */}
            <button
              onClick={() => setExpanded(isOpen ? null : order._id)}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors text-left"
            >
              <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <Package className="w-5 h-5 text-primary-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm">{order.ma_don_hang}</p>
                <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(order.createdAt)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${cfg.color}`}>
                  <Icon className="w-3 h-3" />
                  {cfg.label}
                </span>
                <p className="font-bold text-primary-600 text-sm whitespace-nowrap">
                  {formatVND(order.tien_thanh_toan)}
                </p>
                <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${isOpen ? 'rotate-90' : ''}`} />
              </div>
            </button>

            {/* Expanded detail */}
            {isOpen && (
              <div className="border-t border-gray-100 px-5 py-4">
                {/* Trạng thái (mobile) */}
                <div className="sm:hidden mb-3">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${cfg.color}`}>
                    <Icon className="w-3 h-3" />
                    {cfg.label}
                  </span>
                </div>

                {/* Thông tin giao hàng */}
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 mb-1">Địa chỉ giao hàng</p>
                    <p className="text-sm text-gray-700">{order.dia_chi_giao}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 mb-1">Thanh toán</p>
                    <p className="text-sm text-gray-700 capitalize">{order.phuong_thuc_tt?.replace('_', ' ')}</p>
                    {order.giam_gia > 0 && (
                      <p className="text-xs text-green-600 mt-1">Đã giảm: {formatVND(order.giam_gia)}</p>
                    )}
                  </div>
                </div>

                {/* Danh sách sản phẩm */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Sản phẩm</p>
                  {order.chi_tiet?.map((ct, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 truncate">
                          {ct.san_pham_id?.ten_san_pham || 'Sản phẩm'}
                        </p>
                        <p className="text-xs text-gray-400">x{ct.so_luong} × {formatVND(ct.don_gia)}</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 ml-4">
                        {formatVND(ct.so_luong * ct.don_gia)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Tổng */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
                  <p className="text-sm text-gray-500">Tổng thanh toán</p>
                  <p className="text-lg font-bold text-primary-600">{formatVND(order.tien_thanh_toan)}</p>
                </div>

                {CO_THE_HUY.includes(order.trang_thai) && (
                  <div className="mt-4 flex justify-end">
                    <button onClick={() => handleHuy(order)} disabled={huyingId === order._id}
                      className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-full hover:bg-red-50 disabled:opacity-50 transition-colors">
                      <XCircle className="w-4 h-4" />
                      {huyingId === order._id ? 'Đang hủy...' : 'Hủy đơn'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function TaiKhoan() {
  const { user, updateUser, openLogin } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [tab, setTab] = useState(searchParams.get('tab') || 'thongtin')

  // Redirect nếu chưa đăng nhập
  useEffect(() => {
    if (!user) {
      openLogin()
      navigate('/')
    }
  }, [user])

  if (!user) return null

  const tabs = [
    { id: 'thongtin', label: 'Thông tin cá nhân', icon: User },
    { id: 'matkhau',  label: 'Đổi mật khẩu',      icon: Lock },
    { id: 'donhang',  label: 'Đơn hàng của tôi',  icon: Package },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      

      <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Tài khoản của tôi</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar tabs */}
          <aside className="lg:w-56 flex-shrink-0">
            <nav className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Mini profile */}
              <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                <Avatar name={user.ho_ten} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{user.ho_ten}</p>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
              </div>

              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium transition-colors border-l-2 ${
                    tab === id
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {tab === 'thongtin' && <TabThongTin user={user} updateUser={updateUser} />}
            {tab === 'matkhau'  && <TabMatKhau  user={user} updateUser={updateUser} />}
            {tab === 'donhang'  && <TabDonHang  userId={user._id} />}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
