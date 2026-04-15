import { useEffect, useState, useCallback } from 'react'
import {
 Search, Edit2, Trash2, Users, UserCheck, UserX,
 ChevronLeft, ChevronRight, X, Check, AlertTriangle,
 RefreshCw, Phone, MapPin, ShieldCheck, Eye, EyeOff,
 Mail, Calendar, Crown
} from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import { nguoiDungAPI } from '../../services/api'

/* ─── Dữ liệu mẫu (dùng khi chưa đăng nhập admin) ─── */
const MOCK_USERS = [
 { _id: 'm1', ho_ten: 'Admin TechParts', email: 'admin@techparts.vn', so_dien_thoai: '0901 234 567', dia_chi: '123 Lý Thường Kiệt, Q.10, TP.HCM', vai_tro: 'admin', trang_thai: true, createdAt: '2024-01-01', updatedAt: '2025-03-10' },
 { _id: 'm2', ho_ten: 'Nguyễn Văn Hùng', email: 'hung.nv@techparts.vn', so_dien_thoai: '0912 345 678', dia_chi: '45 Trần Hưng Đạo, Q.1, TP.HCM', vai_tro: 'staff', trang_thai: true, createdAt: '2024-03-15', updatedAt: '2025-02-20' },
 { _id: 'm3', ho_ten: 'Trần Thị Mai', email: 'mai.tt@techparts.vn', so_dien_thoai: '0923 456 789', dia_chi: '78 Nguyễn Huệ, Q.1, TP.HCM', vai_tro: 'staff', trang_thai: true, createdAt: '2024-06-01', updatedAt: '2025-01-15' },
 { _id: 'm4', ho_ten: 'Lê Quang Bảo', email: 'bao.lq@gmail.com', so_dien_thoai: '0934 567 890', dia_chi: '12 Cộng Hòa, Tân Bình, TP.HCM', vai_tro: 'customer', trang_thai: true, createdAt: '2024-07-10', updatedAt: '2025-03-01' },
 { _id: 'm5', ho_ten: 'Phạm Minh Đức', email: 'duc.pm@gmail.com', so_dien_thoai: '0945 678 901', dia_chi: '56 Đinh Tiên Hoàng, Bình Thạnh, TP.HCM', vai_tro: 'customer', trang_thai: true, createdAt: '2024-08-22', updatedAt: '2025-02-28' },
 { _id: 'm6', ho_ten: 'Vũ Thị Lan', email: 'lan.vt@gmail.com', so_dien_thoai: '0956 789 012', dia_chi: '90 Lê Văn Sỹ, Q.3, TP.HCM', vai_tro: 'customer', trang_thai: false, createdAt: '2024-09-05', updatedAt: '2024-12-10' },
 { _id: 'm7', ho_ten: 'Đỗ Thanh Tùng', email: 'tung.dt@gmail.com', so_dien_thoai: '0967 890 123', dia_chi: '34 Hoàng Diệu, Q.4, TP.HCM', vai_tro: 'customer', trang_thai: true, createdAt: '2024-10-14', updatedAt: '2025-03-05' },
 { _id: 'm8', ho_ten: 'Hoàng Thị Thu', email: 'thu.ht@gmail.com', so_dien_thoai: '0978 901 234', dia_chi: '67 Võ Thị Sáu, Q.3, TP.HCM', vai_tro: 'customer', trang_thai: true, createdAt: '2024-11-20', updatedAt: '2025-02-14' },
 { _id: 'm9', ho_ten: 'Ngô Bá Long', email: 'long.nb@gmail.com', so_dien_thoai: '0989 012 345', dia_chi: '11 Pasteur, Q.1, TP.HCM', vai_tro: 'customer', trang_thai: true, createdAt: '2025-01-03', updatedAt: '2025-03-08' },
 { _id: 'm10', ho_ten: 'Bùi Khánh Linh', email: 'linh.bk@gmail.com', so_dien_thoai: '0990 123 456', dia_chi: '88 Nam Kỳ Khởi Nghĩa, Q.3, TP.HCM', vai_tro: 'customer', trang_thai: false, createdAt: '2025-02-18', updatedAt: '2025-03-01' },
 { _id: 'm11', ho_ten: 'Trịnh Xuân Phúc', email: 'phuc.tx@gmail.com', so_dien_thoai: '0901 234 000', dia_chi: '23 Điện Biên Phủ, Bình Thạnh, TP.HCM', vai_tro: 'guest', trang_thai: true, createdAt: '2025-03-01', updatedAt: '2025-03-09' },
 { _id: 'm12', ho_ten: 'Lý Thị Hoa', email: 'hoa.lt@gmail.com', so_dien_thoai: '0912 000 111', dia_chi: '5 Trường Chinh, Tân Phú, TP.HCM', vai_tro: 'customer', trang_thai: true, createdAt: '2025-03-10', updatedAt: '2025-04-01' },
]

/* ─── Helpers ─── */
function formatDate(dateStr) {
 if (!dateStr) return '—'
 return new Date(dateStr).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function getInitials(name = '') {
 return name.split(' ').slice(-2).map(w => w[0]?.toUpperCase() || '').join('')
}

const AVATAR_COLORS = [
 ['#eff4ff', '#2563eb'], ['#f0fdf4', '#16a34a'], ['#fdf4ff', '#9333ea'],
 ['#fff7ed', '#ea580c'], ['#fefce8', '#ca8a04'], ['#f0f9ff', '#0284c7'],
]

function avatarColor(name = '') {
 const idx = name.charCodeAt(0) % AVATAR_COLORS.length
 return AVATAR_COLORS[idx]
}

const VAI_TRO_MAP = {
 admin: { label: 'Quản trị', bg: '#fdf4ff', color: '#9333ea', icon: Crown },
 staff: { label: 'Nhân viên', bg: '#eff4ff', color: '#2563eb', icon: ShieldCheck },
 customer: { label: 'Khách hàng', bg: '#f0fdf4', color: '#16a34a', icon: UserCheck },
 guest: { label: 'Khách', bg: '#f3f4f6', color: '#6b7280', icon: Users },
}

const VAI_TRO_OPTS = [
 { value: '', label: 'Tất cả vai trò' },
 { value: 'admin', label: 'Quản trị' },
 { value: 'staff', label: 'Nhân viên' },
 { value: 'customer', label: 'Khách hàng' },
 { value: 'guest', label: 'Khách' },
]

/* ─── Badge vai trò ─── */
function VaiTroBadge({ role }) {
 const cfg = VAI_TRO_MAP[role] || VAI_TRO_MAP.guest
 const Icon = cfg.icon
 return (
 <span
 className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium"
 style={{ background: cfg.bg, color: cfg.color }}
 >
 <Icon size={10} />
 {cfg.label}
 </span>
 )
}

/* ─── Badge trạng thái ─── */
function TrangThaiBadge({ active }) {
 return (
 <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
 active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
 }`}>
 <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-green-500' : 'bg-red-500'}`} />
 {active ? 'Hoạt động' : 'Đã khóa'}
 </span>
 )
}

/* ─── Skeleton ─── */
function SkeletonRow() {
 return (
 <tr>
 {[60, 160, 130, 110, 90, 80, 70].map((w, i) => (
 <td key={i} className="px-4 py-3">
 <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: w }} />
 </td>
 ))}
 </tr>
 )
}

/* ─── Toast ─── */
function Toast({ msg, type, onClose }) {
 useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t) }, [onClose])
 return (
 <div className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl animate-slide-in-right text-white text-sm
 ${type === 'success' ? 'bg-green-600' : type === 'error' ? 'bg-red-600' : 'bg-blue-600'}`}>
 {type === 'success' ? <Check size={16} /> : <AlertTriangle size={16} />}
 {msg}
 <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={14} /></button>
 </div>
 )
}

/* ─── Modal chi tiết / chỉnh sửa ─── */
const FORM_DEFAULT = { ho_ten: '', email: '', so_dien_thoai: '', dia_chi: '', vai_tro: 'customer', trang_thai: true, mat_khau: '' }

/* Field phải đặt NGOÀI modal để tránh bị tạo lại mỗi lần re-render (gây mất focus) */
function Field({ label, name, type = 'text', placeholder, required, form, errors, set }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1.5">{label}{required && ' *'}</label>
      <input
        type={type} value={form[name]} onChange={e => set(name, e.target.value)}
        placeholder={placeholder}
        className={`w-full border rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200
        focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white
        ${errors[name] ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
      />
      {errors[name] && <p className="text-[11px] text-red-500 mt-1">{errors[name]}</p>}
    </div>
  )
}

function KhachHangModal({ open, onClose, editItem, onSaved }) {
 const [form, setForm] = useState(FORM_DEFAULT)
 const [saving, setSaving] = useState(false)
 const [errors, setErrors] = useState({})
 const [showPass, setShowPass] = useState(false)

 useEffect(() => {
 if (editItem) {
 setForm({
 ho_ten: editItem.ho_ten || '',
 email: editItem.email || '',
 so_dien_thoai: editItem.so_dien_thoai || '',
 dia_chi: editItem.dia_chi || '',
 vai_tro: editItem.vai_tro || 'customer',
 trang_thai: editItem.trang_thai ?? true,
 mat_khau: '',
 })
 } else {
 setForm(FORM_DEFAULT)
 }
 setErrors({})
 setShowPass(false)
 }, [editItem, open])

 const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

 const validate = () => {
 const e = {}
 if (!form.ho_ten.trim()) e.ho_ten = 'Vui lòng nhập họ tên'
 if (!form.email.trim()) e.email = 'Vui lòng nhập email'
 else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email không hợp lệ'
 if (!editItem && !form.mat_khau) e.mat_khau = 'Vui lòng nhập mật khẩu'
 if (form.mat_khau && form.mat_khau.length < 6) e.mat_khau = 'Mật khẩu tối thiểu 6 ký tự'
 return e
 }

 const handleSubmit = async () => {
 const e = validate()
 if (Object.keys(e).length) { setErrors(e); return }
 setSaving(true)
 try {
 const payload = { ...form }
 if (!payload.mat_khau) delete payload.mat_khau
 if (editItem) await nguoiDungAPI.update(editItem._id, payload)
 else await nguoiDungAPI.create(payload)
 onSaved(editItem ? 'Cập nhật thành công!' : 'Thêm khách hàng thành công!')
 onClose()
 } catch (err) {
 setErrors({ api: err.response?.data?.message || 'Đã có lỗi xảy ra' })
 } finally {
 setSaving(false)
 }
 }

 if (!open) return null

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
 <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
 <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-scale-in max-h-[90vh] flex flex-col">

 {/* Header */}
 <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
 <div className="flex items-center gap-3">
 {editItem && (
 <div
 className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
 style={{ background: avatarColor(editItem.ho_ten)[0], color: avatarColor(editItem.ho_ten)[1] }}
 >
 {getInitials(editItem.ho_ten)}
 </div>
 )}
 <div>
 <h2 className="text-base font-semibold text-gray-900">
 {editItem ? 'Chỉnh sửa khách hàng' : 'Thêm khách hàng mới'}
 </h2>
 <p className="text-xs text-gray-400 mt-0.5">
 {editItem ? editItem.email : 'Điền thông tin bên dưới'}
 </p>
 </div>
 </div>
 <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all">
 <X size={16} />
 </button>
 </div>

 {/* Body */}
 <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">
 {errors.api && (
 <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
 <AlertTriangle size={15} /> {errors.api}
 </div>
 )}

 <div className="grid grid-cols-2 gap-4">
 <div className="col-span-2"><Field label="Họ và tên" name="ho_ten" placeholder="VD: Nguyễn Văn A" required form={form} errors={errors} set={set} /></div>
 <Field label="Email" name="email" type="email" placeholder="example@email.com" required form={form} errors={errors} set={set} />
 <Field label="Số điện thoại" name="so_dien_thoai" placeholder="0912 345 678" form={form} errors={errors} set={set} />

 {/* Mật khẩu */}
 <div className="col-span-2">
 <label className="block text-xs font-medium text-gray-700 mb-1.5">
 Mật khẩu {editItem ? '(để trống nếu không đổi)' : '*'}
 </label>
 <div className="relative">
 <input
 type={showPass ? 'text' : 'password'}
 value={form.mat_khau}
 onChange={e => set('mat_khau', e.target.value)}
 placeholder={editItem ? '••••••••' : 'Tối thiểu 6 ký tự'}
 className={`w-full border rounded-lg px-3 py-2 pr-10 text-sm outline-none transition-all duration-200
 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white
 ${errors.mat_khau ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
 />
 <button
 type="button" onClick={() => setShowPass(v => !v)}
 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
 >
 {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
 </button>
 </div>
 {errors.mat_khau && <p className="text-[11px] text-red-500 mt-1">{errors.mat_khau}</p>}
 </div>

 <div className="col-span-2"><Field label="Địa chỉ" name="dia_chi" placeholder="123 Đường ABC, Quận 1, TP.HCM" form={form} errors={errors} set={set} /></div>

 {/* Vai trò */}
 <div>
 <label className="block text-xs font-medium text-gray-700 mb-1.5">Vai trò</label>
 <select
 value={form.vai_tro} onChange={e => set('vai_tro', e.target.value)}
 className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 outline-none focus:border-blue-500 transition-all"
 >
 {VAI_TRO_OPTS.filter(o => o.value).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
 </select>
 </div>

 {/* Trạng thái */}
 <div>
 <label className="block text-xs font-medium text-gray-700 mb-2">Trạng thái</label>
 <div className="flex gap-2">
 {[{ val: true, label: 'Hoạt động', clr: 'green' }, { val: false, label: 'Khóa', clr: 'red' }].map(o => (
 <button key={String(o.val)} type="button" onClick={() => set('trang_thai', o.val)}
 className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-medium transition-all duration-150
 ${form.trang_thai === o.val
 ? o.clr === 'green' ? 'bg-green-50 border-green-400 text-green-700' : 'bg-red-50 border-red-400 text-red-600'
 : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
 >
 <span className={`w-1.5 h-1.5 rounded-full ${form.trang_thai === o.val
 ? o.clr === 'green' ? 'bg-green-500' : 'bg-red-500'
 : 'bg-gray-300'}`}
 />
 {o.label}
 </button>
 ))}
 </div>
 </div>
 </div>
 </div>

 {/* Footer */}
 <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
 <button onClick={onClose}
 className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
 Hủy
 </button>
 <button onClick={handleSubmit} disabled={saving}
 className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-medium rounded-lg
 hover:from-blue-700 hover:to-blue-600 hover:shadow-[0_4px_12px_rgba(37,99,235,0.4)]
 hover:scale-[1.02] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200">
 {saving ? <><RefreshCw size={14} className="animate-spin" /> Đang lưu...</> : <><Check size={14} /> {editItem ? 'Cập nhật' : 'Thêm mới'}</>}
 </button>
 </div>
 </div>
 </div>
 )
}

/* ─── Modal xem chi tiết ─── */
function XemChiTietModal({ open, item, onClose, onEdit }) {
 if (!open || !item) return null
 const [bg, clr] = avatarColor(item.ho_ten)

 const Row = ({ icon: Icon, label, value }) => (
 <div className="flex items-start gap-3 py-2.5 border-b border-gray-50 last:border-0">
 <div className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
 <Icon size={13} color="#9ca3af" />
 </div>
 <div className="flex-1 min-w-0">
 <p className="text-[11px] text-gray-400 mb-0.5">{label}</p>
 <p className="text-sm text-gray-800 font-medium truncate">{value || '—'}</p>
 </div>
 </div>
 )

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
 <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
 <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-scale-in">

 {/* Avatar header */}
 <div className="px-6 pt-6 pb-4 text-center border-b border-gray-100">
 <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-3 transition-transform hover:scale-105"
 style={{ background: bg, color: clr }}>
 {getInitials(item.ho_ten)}
 </div>
 <h3 className="text-base font-semibold text-gray-900">{item.ho_ten}</h3>
 <p className="text-xs text-gray-400 mt-0.5">{item.email}</p>
 <div className="flex items-center justify-center gap-2 mt-2">
 <VaiTroBadge role={item.vai_tro} />
 <TrangThaiBadge active={item.trang_thai} />
 </div>
 </div>

 {/* Info */}
 <div className="px-6 py-2">
 <Row icon={Phone} label="Số điện thoại" value={item.so_dien_thoai} />
 <Row icon={MapPin} label="Địa chỉ" value={item.dia_chi} />
 <Row icon={Calendar} label="Ngày tham gia" value={formatDate(item.createdAt)} />
 <Row icon={Calendar} label="Cập nhật lần cuối" value={formatDate(item.updatedAt)} />
 </div>

 {/* Footer */}
 <div className="flex gap-2 px-6 py-4 border-t border-gray-100">
 <button onClick={onClose}
 className="flex-1 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-all">
 Đóng
 </button>
 <button onClick={() => { onClose(); onEdit(item) }}
 className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg
 hover:bg-blue-700 hover:shadow-[0_4px_12px_rgba(37,99,235,0.3)] hover:scale-[1.02] transition-all">
 <Edit2 size={13} /> Chỉnh sửa
 </button>
 </div>
 </div>
 </div>
 )
}

/* ─── Modal xác nhận xóa ─── */
function XoaModal({ open, item, onClose, onConfirm, deleting }) {
 if (!open) return null
 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
 <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
 <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-scale-in p-6 text-center">
 <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
 <Trash2 size={24} className="text-red-500" />
 </div>
 <h3 className="text-base font-semibold text-gray-900 mb-2">Xác nhận xóa</h3>
 <p className="text-sm text-gray-500 mb-6">
 Bạn có chắc muốn xóa tài khoản<br />
 <span className="font-semibold text-gray-800">"{item?.ho_ten}"</span>?<br />
 <span className="text-red-500 text-xs">Hành động này không thể hoàn tác.</span>
 </p>
 <div className="flex gap-3">
 <button onClick={onClose}
 className="flex-1 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-all">
 Hủy
 </button>
 <button onClick={onConfirm} disabled={deleting}
 className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-600 text-white text-sm font-medium rounded-lg
 hover:bg-red-700 disabled:opacity-60 transition-all">
 {deleting ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />} Xóa
 </button>
 </div>
 </div>
 </div>
 )
}

/* ─── Trang chính ─── */
const PAGE_SIZE = 10

export default function AdminKhachHang() {
 const [users, setUsers] = useState([])
 const [loading, setLoading] = useState(true)
 const [search, setSearch] = useState('')
 const [filterVaiTro, setFilterVaiTro] = useState('')
 const [filterTrangThai, setFilterTrangThai] = useState('')
 const [page, setPage] = useState(1)
 const [modalOpen, setModalOpen] = useState(false)
 const [editItem, setEditItem] = useState(null)
 const [viewItem, setViewItem] = useState(null)
 const [xoaItem, setXoaItem] = useState(null)
 const [deleting, setDeleting] = useState(false)
 const [toast, setToast] = useState(null)
 const [hoveredRow, setHoveredRow] = useState(null)

 const showToast = (msg, type = 'success') => setToast({ msg, type })

 const fetchData = useCallback(async () => {
 setLoading(true)
 try {
 const res = await nguoiDungAPI.getAll()
 setUsers(Array.isArray(res.data) ? res.data : [])
 } catch {
 // Dùng dữ liệu mẫu khi chưa đăng nhập admin
 setUsers(MOCK_USERS)
 } finally {
 setLoading(false)
 }
 }, [])

 useEffect(() => { fetchData() }, [fetchData])

 /* Lọc */
 const filtered = users.filter(u => {
 const q = search.toLowerCase()
 const matchSearch = !q || u.ho_ten.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.so_dien_thoai || '').includes(q)
 const matchVT = !filterVaiTro || u.vai_tro === filterVaiTro
 const matchTT = !filterTrangThai || String(u.trang_thai) === filterTrangThai
 return matchSearch && matchVT && matchTT
 })

 const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
 const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

 const resetPage = (fn) => { fn(); setPage(1) }

 const openAdd = () => { setEditItem(null); setModalOpen(true) }
 const openEdit = (item) => { setEditItem(item); setModalOpen(true) }

 const handleDelete = async () => {
 setDeleting(true)
 try {
 await nguoiDungAPI.delete(xoaItem._id)
 showToast('Đã xóa tài khoản!')
 setXoaItem(null)
 fetchData()
 } catch {
 showToast('Xóa thất bại', 'error')
 } finally {
 setDeleting(false)
 }
 }

 /* Thống kê */
 const stats = {
 total: users.length,
 active: users.filter(u => u.trang_thai).length,
 locked: users.filter(u => !u.trang_thai).length,
 newThisMonth: users.filter(u => {
 const d = new Date(u.createdAt)
 const now = new Date()
 return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
 }).length,
 }

 return (
 <div className="admin-layout flex h-screen overflow-hidden text-gray-800 bg-[#f8f9fc] transition-colors duration-200" style={{ fontFamily: "'Inter', sans-serif" }}>
 <AdminSidebar />
 <main className="flex-1 flex flex-col overflow-hidden">
 <AdminTopbar />
 <div className="flex-1 overflow-y-auto px-6 py-[22px]">

 {/* Header */}
 <div className="flex items-center gap-3 mb-5 flex-wrap animate-slide-up">
 <div className="flex-1">
 <h1 className="text-[22px] font-semibold text-gray-900">Quản Lý Khách Hàng</h1>
 <p className="text-xs text-gray-400 mt-0.5">{filtered.length} tài khoản</p>
 </div>
 <button onClick={fetchData}
 className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 transition-all">
 <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Làm mới
 </button>
 <button onClick={openAdd}
 className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-[7px] px-4 py-[7px] text-xs font-medium
 hover:from-blue-700 hover:to-blue-600 hover:shadow-[0_4px_14px_rgba(37,99,235,0.4)] hover:scale-105 active:scale-95 transition-all duration-200">
 <Users size={14} /> Thêm khách hàng
 </button>
 </div>

 {/* Stat cards */}
 <div className="grid grid-cols-4 gap-3.5 mb-5">
 {[
 { label: 'Tổng tài khoản', val: stats.total, icon: <Users size={15} color="#2563eb" />, bg: '#eff4ff', clr: '#2563eb' },
 { label: 'Đang hoạt động', val: stats.active, icon: <UserCheck size={15} color="#16a34a" />, bg: '#f0fdf4', clr: '#16a34a' },
 { label: 'Đã khóa', val: stats.locked, icon: <UserX size={15} color="#dc2626" />, bg: '#fef2f2', clr: '#dc2626' },
 { label: 'Mới tháng này', val: stats.newThisMonth, icon: <Calendar size={15} color="#9333ea" />, bg: '#fdf4ff', clr: '#9333ea' },
 ].map((s, i) => (
 <div key={s.label}
 className="admin-card bg-white rounded-[10px] border border-gray-200 p-4 shadow-sm animate-slide-up
 transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-default"
 style={{ animationDelay: `${i * 60}ms` }}
 onMouseEnter={e => e.currentTarget.style.boxShadow = `0 8px 24px ${s.clr}22, 0 1px 3px rgba(0,0,0,0.06)`}
 onMouseLeave={e => e.currentTarget.style.boxShadow = ''}
 >
 <div className="flex justify-between items-start mb-2">
 <span className="text-xs text-gray-500">{s.label}</span>
 <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: s.bg }}>{s.icon}</div>
 </div>
 <div className="text-2xl font-semibold text-gray-900">{s.val}</div>
 </div>
 ))}
 </div>

 {/* Bộ lọc */}
 <div className="admin-card bg-white rounded-[10px] border border-gray-200 p-4 mb-4 animate-slide-up shadow-sm" style={{ animationDelay: '80ms' }}>
 <div className="flex gap-3 flex-wrap">
 <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 h-9 flex-1 min-w-[200px]
 focus-within:border-blue-400 focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] transition-all">
 <Search size={13} color="#9ca3af" />
 <input
 type="text" value={search} onChange={e => resetPage(() => setSearch(e.target.value))}
 placeholder="Tìm tên, email, số điện thoại..."
 className="bg-transparent outline-none text-sm text-gray-600 placeholder-gray-400 w-full"
 />
 {search && <button onClick={() => resetPage(() => setSearch(''))} className="text-gray-400 hover:text-gray-600"><X size={13} /></button>}
 </div>

 <select value={filterVaiTro} onChange={e => resetPage(() => setFilterVaiTro(e.target.value))}
 className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-gray-50 outline-none focus:border-blue-400 transition-all cursor-pointer">
 {VAI_TRO_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
 </select>

 <select value={filterTrangThai} onChange={e => resetPage(() => setFilterTrangThai(e.target.value))}
 className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-gray-50 outline-none focus:border-blue-400 transition-all cursor-pointer">
 <option value="">Tất cả trạng thái</option>
 <option value="true">Hoạt động</option>
 <option value="false">Đã khóa</option>
 </select>

 {(search || filterVaiTro || filterTrangThai) && (
 <button
 onClick={() => resetPage(() => { setSearch(''); setFilterVaiTro(''); setFilterTrangThai('') })}
 className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 border border-red-200 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-all">
 <X size={12} /> Xóa bộ lọc
 </button>
 )}
 </div>
 </div>

 {/* Bảng */}
 <div className="admin-card bg-white rounded-[10px] border border-gray-200 shadow-sm overflow-hidden animate-slide-up" style={{ animationDelay: '120ms' }}>
 <div className="overflow-x-auto">
 <table className="w-full border-collapse table-fixed min-w-[700px]">
 <colgroup>
 <col style={{ width: '28%' }} /> {/* Khách hàng */}
 <col style={{ width: '22%' }} /> {/* Liên hệ */}
 <col style={{ width: '14%' }} /> {/* Vai trò */}
 <col style={{ width: '14%' }} /> {/* Trạng thái */}
 <col style={{ width: '14%' }} /> {/* Ngày tham gia */}
 <col style={{ width: '8%' }} /> {/* Thao tác */}
 </colgroup>
 <thead>
 <tr className="bg-gray-50 border-b border-gray-100">
 {['Khách hàng', 'Liên hệ', 'Vai trò', 'Trạng thái', 'Ngày tham gia', 'Thao tác'].map(h => (
 <th key={h} className="text-[10px] uppercase tracking-[0.5px] text-gray-400 font-medium px-4 py-3 text-left whitespace-nowrap">
 {h}
 </th>
 ))}
 </tr>
 </thead>
 <tbody>
 {loading
 ? Array(6).fill(0).map((_, i) => <SkeletonRow key={i} />)
 : paginated.length === 0
 ? (
 <tr>
 <td colSpan={6} className="text-center py-16">
 <Users size={40} className="mx-auto text-gray-200 mb-3" />
 <p className="text-sm text-gray-400 font-medium">Không tìm thấy khách hàng nào</p>
 <p className="text-xs text-gray-300 mt-1">Thử thay đổi bộ lọc hoặc thêm tài khoản mới</p>
 </td>
 </tr>
 )
 : paginated.map((u, i) => {
 const [bg, clr] = avatarColor(u.ho_ten)
 return (
 <tr
 key={u._id}
 className="border-b border-gray-100 transition-all duration-150 animate-slide-in-right cursor-pointer"
 style={{ background: hoveredRow === u._id ? '#f8faff' : 'transparent', animationDelay: `${i * 40}ms` }}
 onMouseEnter={() => setHoveredRow(u._id)}
 onMouseLeave={() => setHoveredRow(null)}
 onClick={() => setViewItem(u)}
 >
 {/* Tên + avatar */}
 <td className="px-4 py-3">
 <div className="flex items-center gap-3">
 <div
 className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 transition-transform duration-200"
 style={{
 background: bg, color: clr,
 transform: hoveredRow === u._id ? 'scale(1.1)' : 'scale(1)',
 }}
 >
 {getInitials(u.ho_ten)}
 </div>
 <div className="min-w-0">
 <p className="text-xs font-semibold text-gray-900 truncate max-w-[150px]">{u.ho_ten}</p>
 <p className="text-[11px] text-gray-400 truncate max-w-[150px]">{u.email}</p>
 </div>
 </div>
 </td>

 {/* Liên hệ */}
 <td className="px-4 py-3">
 {u.so_dien_thoai
 ? (
 <div className="flex items-center gap-1.5 text-xs text-gray-600">
 <Phone size={11} className="text-gray-400 flex-shrink-0" />
 {u.so_dien_thoai}
 </div>
 )
 : <span className="text-xs text-gray-300">—</span>
 }
 {u.dia_chi && (
 <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-0.5">
 <MapPin size={10} className="flex-shrink-0" />
 <span className="truncate max-w-[130px]">{u.dia_chi}</span>
 </div>
 )}
 </td>

 {/* Vai trò */}
 <td className="px-4 py-3"><VaiTroBadge role={u.vai_tro} /></td>

 {/* Trạng thái */}
 <td className="px-4 py-3"><TrangThaiBadge active={u.trang_thai} /></td>

 {/* Ngày */}
 <td className="px-4 py-3">
 <div className="flex items-center gap-1.5 text-xs text-gray-500">
 <Calendar size={11} className="text-gray-300 flex-shrink-0" />
 {formatDate(u.createdAt)}
 </div>
 </td>

 {/* Thao tác */}
 <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
 <div className="flex items-center gap-1">
 <button onClick={() => setViewItem(u)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-blue-50 hover:text-blue-600 transition-all duration-150 hover:scale-110"
 title="Xem chi tiết">
 <Mail size={14} />
 </button>
 <button onClick={() => openEdit(u)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-amber-50 hover:text-amber-600 transition-all duration-150 hover:scale-110"
 title="Chỉnh sửa">
 <Edit2 size={14} />
 </button>
 <button onClick={() => setXoaItem(u)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-red-50 hover:text-red-600 transition-all duration-150 hover:scale-110"
 title="Xóa">
 <Trash2 size={14} />
 </button>
 </div>
 </td>
 </tr>
 )
 })
 }
 </tbody>
 </table>
 </div>

 {/* Phân trang */}
 {!loading && filtered.length > 0 && (
 <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50">
 <span className="text-xs text-gray-400">
 Hiển thị {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length} tài khoản
 </span>
 <div className="flex items-center gap-1">
 <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed
 transition-all border border-gray-200 bg-white">
 <ChevronLeft size={14} />
 </button>
 {Array.from({ length: totalPages }, (_, i) => i + 1)
 .filter(n => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
 .reduce((acc, n, i, arr) => { if (i > 0 && n - arr[i - 1] > 1) acc.push('...'); acc.push(n); return acc }, [])
 .map((n, i) => n === '...'
 ? <span key={`d${i}`} className="px-1 text-gray-400 text-xs">···</span>
 : <button key={n} onClick={() => setPage(n)}
 className={`w-8 h-8 rounded-lg text-xs font-medium transition-all duration-150
 ${page === n ? 'bg-blue-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
 {n}
 </button>
 )
 }
 <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed
 transition-all border border-gray-200 bg-white">
 <ChevronRight size={14} />
 </button>
 </div>
 </div>
 )}
 </div>

 </div>
 </main>

 {/* Modals */}
 <KhachHangModal open={modalOpen} onClose={() => setModalOpen(false)} editItem={editItem}
 onSaved={(msg) => { showToast(msg); fetchData() }} />
 <XemChiTietModal open={!!viewItem} item={viewItem} onClose={() => setViewItem(null)} onEdit={openEdit} />
 <XoaModal open={!!xoaItem} item={xoaItem} onClose={() => setXoaItem(null)} onConfirm={handleDelete} deleting={deleting} />

 {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
 </div>
 )
}
