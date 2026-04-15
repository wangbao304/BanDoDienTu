import { useState, useEffect } from 'react'
import {
  User, Lock, Bell, Palette, Save, CheckCircle, Eye, EyeOff,
  Moon, Sun, Monitor, Shield, Mail, Phone, AlertCircle, LogOut
} from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { nguoiDungAPI } from '../../services/api'

const TABS = [
  { id: 'account', label: 'Tài khoản', icon: User },
  { id: 'security', label: 'Bảo mật', icon: Shield },
  { id: 'notifications', label: 'Thông báo', icon: Bell },
  { id: 'appearance', label: 'Giao diện', icon: Palette },
]

const NOTIF_DEFAULTS = {
  don_hang_moi: true,
  don_huy: true,
  danh_gia_moi: true,
  canh_bao_ton_kho: true,
  bao_cao_hang_tuan: false,
  khach_hang_moi: false,
}

const NOTIF_ITEMS = [
  { key: 'don_hang_moi', label: 'Đơn hàng mới', desc: 'Nhận thông báo khi có đơn hàng mới' },
  { key: 'don_huy', label: 'Đơn hàng bị hủy', desc: 'Thông báo khi khách hủy đơn' },
  { key: 'danh_gia_moi', label: 'Đánh giá mới', desc: 'Thông báo khi có đánh giá sản phẩm mới' },
  { key: 'canh_bao_ton_kho', label: 'Cảnh báo tồn kho', desc: 'Thông báo khi sản phẩm sắp hết hàng' },
  { key: 'bao_cao_hang_tuan', label: 'Báo cáo hàng tuần', desc: 'Nhận báo cáo doanh thu mỗi tuần qua email' },
  { key: 'khach_hang_moi', label: 'Khách hàng đăng ký mới', desc: 'Thông báo khi có tài khoản mới' },
]

// ─── Shared UI ───────────────────────────────────────────────────────────────

function Toast({ message, type = 'success' }) {
  return (
    <div className={`fixed top-5 right-5 z-[9999] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 ${type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
      {type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
      <span className="text-sm font-medium">{message}</span>
    </div>
  )
}

function SectionCard({ title, description, icon: Icon, children }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-50 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
          <Icon size={16} className="text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
          {description && <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>}
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

function InputField({ label, value, onChange, placeholder, type = 'text', icon: Icon, hint, disabled }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">{label}</label>
      <div className="relative">
        {Icon && <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />}
        <input
          type={type}
          value={value}
          onChange={e => onChange && onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full border border-gray-200 dark:border-gray-600 rounded-xl py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition-all dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-500 ${Icon ? 'pl-9 pr-3' : 'px-3'} ${disabled ? 'bg-gray-50 dark:bg-gray-800 text-gray-400 cursor-not-allowed' : ''}`}
        />
      </div>
      {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  )
}

function SaveButton({ onClick, saving, label = 'Lưu thay đổi', type = 'button' }) {
  return (
    <button
      type={type}
      onClick={type === 'button' ? onClick : undefined}
      disabled={saving}
      className="flex items-center gap-2 px-5 py-2 text-white text-sm font-medium rounded-xl shadow hover:opacity-90 transition-all disabled:opacity-60"
      style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}
    >
      <Save size={15} />
      {saving ? 'Đang lưu...' : label}
    </button>
  )
}

// ─── Tab: Tài khoản ──────────────────────────────────────────────────────────

function TabAccount({ showToast }) {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    ho_ten: user?.ho_ten || '',
    email: user?.email || '',
    so_dien_thoai: user?.so_dien_thoai || '',
  })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  // Đồng bộ khi user thay đổi từ bên ngoài
  useEffect(() => {
    if (user) setForm({ ho_ten: user.ho_ten || '', email: user.email || '', so_dien_thoai: user.so_dien_thoai || '' })
  }, [user])

  async function handleSave() {
    setSaving(true)
    try {
      await updateUser(user._id, { ho_ten: form.ho_ten, email: form.email, so_dien_thoai: form.so_dien_thoai })
      showToast('Đã cập nhật thông tin tài khoản!')
    } catch (err) {
      showToast(err.response?.data?.message || 'Lưu thất bại. Thử lại.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const initials = form.ho_ten ? form.ho_ten.trim().split(' ').map(w => w[0]).slice(-2).join('').toUpperCase() : 'QT'

  return (
    <div className="space-y-5">
      <SectionCard title="Thông tin cá nhân" icon={User} description="Thông tin hiển thị trong hệ thống quản trị">
        <div className="flex items-center gap-5 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-2xl font-bold text-blue-600 dark:text-blue-400 flex-shrink-0 select-none">
            {initials}
          </div>
          <div>
            <div className="text-base font-semibold text-gray-900 dark:text-gray-100">{user?.ho_ten || 'Quản trị viên'}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 mt-1">
              Quản trị viên
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <InputField label="Họ và tên" value={form.ho_ten} onChange={v => set('ho_ten', v)} placeholder="Nguyễn Văn A" icon={User} />
          <InputField label="Email" value={form.email} onChange={v => set('email', v)} placeholder="admin@techparts.vn" icon={Mail} type="email" />
          <InputField label="Số điện thoại" value={form.so_dien_thoai} onChange={v => set('so_dien_thoai', v)} placeholder="0123 456 789" icon={Phone} />
          <InputField label="Vai trò" value="Quản trị viên" disabled icon={Shield} />
        </div>
      </SectionCard>

      <div className="flex justify-end">
        <SaveButton onClick={handleSave} saving={saving} />
      </div>
    </div>
  )
}

// ─── Tab: Bảo mật ────────────────────────────────────────────────────────────

function TabSecurity({ showToast }) {
  const { user, logout } = useAuth()
  const [form, setForm] = useState({ mat_khau_cu: '', mat_khau_moi: '', xac_nhan: '' })
  const [show, setShow] = useState({ mat_khau_cu: false, mat_khau_moi: false, xac_nhan: false })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const toggle = key => setShow(s => ({ ...s, [key]: !s[key] }))
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError('') }

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.mat_khau_moi.length < 6) { setError('Mật khẩu mới phải có ít nhất 6 ký tự.'); return }
    if (form.mat_khau_moi !== form.xac_nhan) { setError('Mật khẩu xác nhận không khớp.'); return }

    setSaving(true)
    try {
      await nguoiDungAPI.doiMatKhau(user._id, {
        mat_khau_cu: form.mat_khau_cu,
        mat_khau_moi: form.mat_khau_moi,
      })
      showToast('Đổi mật khẩu thành công!')
      setForm({ mat_khau_cu: '', mat_khau_moi: '', xac_nhan: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'Đổi mật khẩu thất bại. Thử lại.')
    } finally {
      setSaving(false)
    }
  }

  const strengthLevel = (p) => {
    if (!p) return 0
    let score = 0
    if (p.length >= 6) score++
    if (p.length >= 10) score++
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) score++
    return score
  }
  const strength = strengthLevel(form.mat_khau_moi)
  const strengthColor = ['bg-gray-200', 'bg-red-400', 'bg-orange-400', 'bg-green-400']
  const strengthLabel = ['', 'Yếu', 'Trung bình', 'Mạnh']

  const FIELDS = [
    { key: 'mat_khau_cu', label: 'Mật khẩu hiện tại', placeholder: '••••••••' },
    { key: 'mat_khau_moi', label: 'Mật khẩu mới', placeholder: 'Ít nhất 6 ký tự' },
    { key: 'xac_nhan', label: 'Xác nhận mật khẩu mới', placeholder: 'Nhập lại mật khẩu mới' },
  ]

  return (
    <div className="space-y-5">
      <SectionCard title="Đổi mật khẩu" icon={Lock} description="Nên dùng mật khẩu mạnh, kết hợp chữ hoa, số và ký tự đặc biệt">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-xl text-sm text-red-600 dark:text-red-400">
              <AlertCircle size={15} className="flex-shrink-0" />
              {error}
            </div>
          )}

          {FIELDS.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">{label}</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={show[key] ? 'text' : 'password'}
                  value={form[key]}
                  onChange={e => set(key, e.target.value)}
                  placeholder={placeholder}
                  required
                  className="w-full pl-9 pr-10 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition-all dark:bg-gray-700 dark:text-gray-100"
                />
                <button type="button" onClick={() => toggle(key)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {show[key] ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {/* Strength bar chỉ ở mật khẩu mới */}
              {key === 'mat_khau_moi' && form.mat_khau_moi && (
                <div className="mt-1.5">
                  <div className="flex gap-1">
                    {[1, 2, 3].map(l => (
                      <div key={l} className={`h-1 flex-1 rounded-full transition-colors ${strength >= l ? strengthColor[strength] : 'bg-gray-200'}`} />
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{strengthLabel[strength]}</p>
                </div>
              )}
            </div>
          ))}

          <SaveButton type="submit" saving={saving} label="Cập nhật mật khẩu" />
        </form>
      </SectionCard>

      <SectionCard title="Phiên đăng nhập" icon={Shield} description="Đăng xuất để bảo vệ tài khoản trên các thiết bị khác">
        <div className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-gray-700">
          <div>
            <div className="text-sm font-medium text-gray-800 dark:text-gray-200">Phiên hiện tại</div>
            <div className="text-xs text-gray-400 mt-0.5">Trình duyệt này · Đang hoạt động</div>
          </div>
          <span className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-full font-medium">
            Thiết bị này
          </span>
        </div>
        <div className="pt-4">
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-700 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <LogOut size={15} />
            Đăng xuất khỏi tài khoản
          </button>
        </div>
      </SectionCard>
    </div>
  )
}

// ─── Tab: Thông báo ───────────────────────────────────────────────────────────

function TabNotifications({ showToast }) {
  const [settings, setSettings] = useState(() => {
    try {
      return { ...NOTIF_DEFAULTS, ...JSON.parse(localStorage.getItem('admin_notifications') || '{}') }
    } catch {
      return NOTIF_DEFAULTS
    }
  })
  const [dirty, setDirty] = useState(false)

  function toggle(key) {
    setSettings(s => ({ ...s, [key]: !s[key] }))
    setDirty(true)
  }

  function handleSave() {
    localStorage.setItem('admin_notifications', JSON.stringify(settings))
    setDirty(false)
    showToast('Đã lưu cài đặt thông báo!')
  }

  return (
    <div className="space-y-5">
      <SectionCard title="Thông báo hệ thống" icon={Bell} description="Chọn loại thông báo bạn muốn nhận trong dashboard">
        <div className="space-y-1">
          {NOTIF_ITEMS.map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-gray-700 last:border-0">
              <div>
                <div className="text-sm font-medium text-gray-800 dark:text-gray-200">{label}</div>
                <div className="text-xs text-gray-400">{desc}</div>
              </div>
              <button
                onClick={() => toggle(key)}
                className={`relative w-10 h-[22px] rounded-full transition-colors ${settings[key] ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'}`}
              >
                <span className={`absolute top-[3px] left-[3px] w-4 h-4 bg-white rounded-full shadow transition-transform ${settings[key] ? 'translate-x-[18px]' : ''}`} />
              </button>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="flex justify-end">
        <SaveButton onClick={handleSave} saving={false} label={dirty ? 'Lưu thay đổi' : 'Đã lưu'} />
      </div>
    </div>
  )
}

// ─── Tab: Giao diện ───────────────────────────────────────────────────────────

function TabAppearance({ showToast }) {
  const { theme, setTheme } = useTheme()

  const THEMES = [
    { value: 'light', label: 'Sáng', icon: Sun, desc: 'Giao diện màu sáng' },
    { value: 'dark', label: 'Tối', icon: Moon, desc: 'Giao diện màu tối' },
    { value: 'system', label: 'Hệ thống', icon: Monitor, desc: 'Theo thiết lập máy tính' },
  ]

  function handleTheme(value) {
    setTheme(value)
    showToast(`Đã chuyển sang giao diện ${THEMES.find(t => t.value === value)?.label}!`)
  }

  return (
    <div className="space-y-5">
      <SectionCard title="Chủ đề màu" icon={Palette} description="Thay đổi ngay lập tức, được lưu tự động">
        <div className="grid grid-cols-3 gap-3">
          {THEMES.map(({ value, label, icon: Icon, desc }) => (
            <button
              key={value}
              onClick={() => handleTheme(value)}
              className={`flex flex-col items-center gap-3 py-5 rounded-xl border-2 transition-all ${
                theme === value
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`}
            >
              <Icon size={22} />
              <div className="text-center">
                <div className="text-sm font-medium">{label}</div>
                <div className="text-xs opacity-60 mt-0.5">{desc}</div>
              </div>
              {theme === value && (
                <span className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                  <CheckCircle size={12} color="white" />
                </span>
              )}
            </button>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}

// ─── Main ────────────────────────────────────────────────────────────────────

export default function AdminCaiDat() {
  const [activeTab, setActiveTab] = useState('account')
  const [toast, setToast] = useState(null) // { message, type }

  function showToast(message, type = 'success') {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <div className="admin-layout flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden transition-colors duration-200">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar />
        <main className="flex-1 overflow-y-auto p-6">
          {toast && <Toast message={toast.message} type={toast.type} />}

          <div className="mb-6">
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Cài đặt</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Quản lý tài khoản, bảo mật và tùy chỉnh giao diện</p>
          </div>

          <div className="flex gap-1 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-1 shadow-sm mb-6 overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === id
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-800 dark:hover:text-gray-200'
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'account' && <TabAccount showToast={showToast} />}
          {activeTab === 'security' && <TabSecurity showToast={showToast} />}
          {activeTab === 'notifications' && <TabNotifications showToast={showToast} />}
          {activeTab === 'appearance' && <TabAppearance showToast={showToast} />}
        </main>
      </div>
    </div>
  )
}
