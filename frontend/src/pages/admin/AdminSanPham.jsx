import { useEffect, useState, useCallback } from 'react'
import {
 Plus, Search, Edit2, Trash2, Package,
 ChevronLeft, ChevronRight, X, Check, AlertTriangle,
 Filter, RefreshCw, Image as ImageIcon, Tag
} from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import { sanPhamAPI, danhMucAPI } from '../../services/api'

const TRANG_THAI_OPTS = [
 { value: '', label: 'Tất cả trạng thái' },
 { value: 'true', label: 'Đang bán' },
 { value: 'false', label: 'Ngừng bán' },
]

function formatVND(n) {
 return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
}

/* ─── Badge trạng thái ─── */
function TrangThaiBadge({ active }) {
 return (
 <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium transition-all ${
 active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
 }`}>
 <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-green-500' : 'bg-gray-400'}`} />
 {active ? 'Đang bán' : 'Ngừng bán'}
 </span>
 )
}

/* ─── Skeleton loading ─── */
function SkeletonRow() {
 return (
 <tr>
 {[1,2,3,4,5,6].map(i => (
 <td key={i} className="px-4 py-3">
 <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: i === 2 ? '80%' : '60%' }} />
 </td>
 ))}
 </tr>
 )
}

/* ─── Toast ─── */
function Toast({ msg, type, onClose }) {
 useEffect(() => {
 const t = setTimeout(onClose, 3000)
 return () => clearTimeout(t)
 }, [onClose])
 return (
 <div className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl animate-slide-in-right
 ${type === 'success' ? 'bg-green-600' : type === 'error' ? 'bg-red-600' : 'bg-blue-600'} text-white text-sm`}>
 {type === 'success' ? <Check size={16} /> : <AlertTriangle size={16} />}
 {msg}
 <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={14} /></button>
 </div>
 )
}

/* ─── Modal thêm / sửa ─── */
const FORM_DEFAULT = {
 ten_san_pham: '', ma_san_pham: '', danh_muc_id: '',
 gia_ban: '', gia_goc: '', so_luong_ton: '',
 mo_ta: '', hinh_anh: '', trang_thai: true,
}

function SanPhamModal({ open, onClose, editItem, danhMucs, onSaved }) {
 const [form, setForm] = useState(FORM_DEFAULT)
 const [saving, setSaving] = useState(false)
 const [errors, setErrors] = useState({})

 useEffect(() => {
 if (editItem) {
 setForm({
 ten_san_pham: editItem.ten_san_pham || '',
 ma_san_pham: editItem.ma_san_pham || '',
 danh_muc_id: editItem.danh_muc_id?._id || editItem.danh_muc_id || '',
 gia_ban: editItem.gia_ban || '',
 gia_goc: editItem.gia_goc || '',
 so_luong_ton: editItem.so_luong_ton ?? '',
 mo_ta: editItem.mo_ta || '',
 hinh_anh: editItem.hinh_anh || '',
 trang_thai: editItem.trang_thai ?? true,
 })
 } else {
 setForm(FORM_DEFAULT)
 }
 setErrors({})
 }, [editItem, open])

 const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

 const validate = () => {
 const e = {}
 if (!form.ten_san_pham.trim()) e.ten_san_pham = 'Vui lòng nhập tên sản phẩm'
 if (!form.ma_san_pham.trim()) e.ma_san_pham = 'Vui lòng nhập mã sản phẩm'
 if (!form.danh_muc_id) e.danh_muc_id = 'Vui lòng chọn danh mục'
 if (!form.gia_ban || Number(form.gia_ban) <= 0) e.gia_ban = 'Giá bán phải lớn hơn 0'
 if (!form.so_luong_ton && form.so_luong_ton !== 0) e.so_luong_ton = 'Vui lòng nhập số lượng'
 return e
 }

 const handleSubmit = async () => {
 const e = validate()
 if (Object.keys(e).length) { setErrors(e); return }
 setSaving(true)
 try {
 const payload = {
 ...form,
 gia_ban: Number(form.gia_ban),
 gia_goc: form.gia_goc ? Number(form.gia_goc) : null,
 so_luong_ton: Number(form.so_luong_ton),
 }
 if (editItem) await sanPhamAPI.update(editItem._id, payload)
 else await sanPhamAPI.create(payload)
 onSaved(editItem ? 'Cập nhật thành công!' : 'Thêm sản phẩm thành công!')
 onClose()
 } catch (err) {
 setErrors({ api: err.response?.data?.message || 'Đã có lỗi xảy ra' })
 } finally {
 setSaving(false)
 }
 }

 if (!open) return null

 const InputField = ({ label, name, type = 'text', placeholder, half }) => (
 <div className={half ? 'col-span-1' : 'col-span-2'}>
 <label className="block text-xs font-medium text-gray-700 mb-1.5">{label}</label>
 <input
 type={type}
 value={form[name]}
 onChange={e => set(name, e.target.value)}
 placeholder={placeholder}
 className={`w-full border rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200
 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white
 ${errors[name] ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
 />
 {errors[name] && <p className="text-[11px] text-red-500 mt-1">{errors[name]}</p>}
 </div>
 )

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
 {/* Overlay */}
 <div
 className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
 onClick={onClose}
 />
 {/* Modal */}
 <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-scale-in max-h-[90vh] flex flex-col">
 {/* Header */}
 <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
 <div>
 <h2 className="text-base font-semibold text-gray-900">
 {editItem ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
 </h2>
 <p className="text-xs text-gray-400 mt-0.5">
 {editItem ? `Mã: ${editItem.ma_san_pham}` : 'Điền thông tin bên dưới'}
 </p>
 </div>
 <button
 onClick={onClose}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all"
 >
 <X size={16} />
 </button>
 </div>

 {/* Body */}
 <div className="overflow-y-auto flex-1 px-6 py-5">
 {errors.api && (
 <div className="mb-4 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
 <AlertTriangle size={15} /> {errors.api}
 </div>
 )}

 <div className="grid grid-cols-2 gap-4">
 <InputField label="Tên sản phẩm *" name="ten_san_pham" placeholder="VD: Tai nghe Sony WH-1000XM5" />
 <InputField label="Mã sản phẩm *" name="ma_san_pham" placeholder="VD: SP001" half />

 {/* Danh mục */}
 <div className="col-span-1">
 <label className="block text-xs font-medium text-gray-700 mb-1.5">Danh mục *</label>
 <select
 value={form.danh_muc_id}
 onChange={e => set('danh_muc_id', e.target.value)}
 className={`w-full border rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200
 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white
 ${errors.danh_muc_id ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
 >
 <option value="">-- Chọn danh mục --</option>
 {danhMucs.map(dm => (
 <option key={dm._id} value={dm._id}>{dm.ten_danh_muc}</option>
 ))}
 </select>
 {errors.danh_muc_id && <p className="text-[11px] text-red-500 mt-1">{errors.danh_muc_id}</p>}
 </div>

 <InputField label="Giá bán (VNĐ) *" name="gia_ban" type="number" placeholder="VD: 500000" half />
 <InputField label="Giá gốc (VNĐ)" name="gia_goc" type="number" placeholder="Để trống nếu không giảm giá" half />
 <InputField label="Số lượng tồn *" name="so_luong_ton" type="number" placeholder="VD: 100" half />
 <InputField label="URL hình ảnh" name="hinh_anh" placeholder="https://..." />

 {/* Mô tả */}
 <div className="col-span-2">
 <label className="block text-xs font-medium text-gray-700 mb-1.5">Mô tả</label>
 <textarea
 rows={3}
 value={form.mo_ta}
 onChange={e => set('mo_ta', e.target.value)}
 placeholder="Mô tả chi tiết về sản phẩm..."
 className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none resize-none
 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] bg-gray-50 focus:bg-white
 transition-all duration-200"
 />
 </div>

 {/* Trạng thái */}
 <div className="col-span-2">
 <label className="block text-xs font-medium text-gray-700 mb-2">Trạng thái</label>
 <div className="flex gap-3">
 {[{ val: true, label: 'Đang bán', color: 'green' }, { val: false, label: 'Ngừng bán', color: 'gray' }].map(opt => (
 <button
 key={String(opt.val)}
 type="button"
 onClick={() => set('trang_thai', opt.val)}
 className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-150
 ${form.trang_thai === opt.val
 ? opt.color === 'green'
 ? 'bg-green-50 border-green-400 text-green-700'
 : 'bg-gray-100 border-gray-400 text-gray-700'
 : 'border-gray-200 text-gray-500 hover:bg-gray-50'
 }`}
 >
 <span className={`w-2 h-2 rounded-full ${form.trang_thai === opt.val
 ? opt.color === 'green' ? 'bg-green-500' : 'bg-gray-50'
 : 'bg-gray-300'}`}
 />
 {opt.label}
 </button>
 ))}
 </div>
 </div>
 </div>
 </div>

 {/* Footer */}
 <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
 <button
 onClick={onClose}
 className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-150"
 >
 Hủy
 </button>
 <button
 onClick={handleSubmit}
 disabled={saving}
 className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-medium rounded-lg
 hover:from-blue-700 hover:to-blue-600 hover:shadow-[0_4px_12px_rgba(37,99,235,0.4)]
 hover:scale-[1.02] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
 >
 {saving
 ? <><RefreshCw size={14} className="animate-spin" /> Đang lưu...</>
 : <><Check size={14} /> {editItem ? 'Cập nhật' : 'Thêm mới'}</>
 }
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
 Bạn có chắc muốn xóa sản phẩm<br />
 <span className="font-medium text-gray-800">"{item?.ten_san_pham}"</span>?<br />
 <span className="text-red-500 text-xs">Hành động này không thể hoàn tác.</span>
 </p>
 <div className="flex gap-3">
 <button
 onClick={onClose}
 className="flex-1 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-all"
 >
 Hủy
 </button>
 <button
 onClick={onConfirm}
 disabled={deleting}
 className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-600 text-white text-sm font-medium rounded-lg
 hover:bg-red-700 disabled:opacity-60 transition-all"
 >
 {deleting ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />}
 Xóa
 </button>
 </div>
 </div>
 </div>
 )
}

/* ─── Trang chính ─── */
const PAGE_SIZE = 10

export default function AdminSanPham() {
 const [products, setProducts] = useState([])
 const [danhMucs, setDanhMucs] = useState([])
 const [loading, setLoading] = useState(true)
 const [search, setSearch] = useState('')
 const [filterTrangThai, setFilterTrangThai] = useState('')
 const [filterDanhMuc, setFilterDanhMuc] = useState('')
 const [page, setPage] = useState(1)
 const [modalOpen, setModalOpen] = useState(false)
 const [editItem, setEditItem] = useState(null)
 const [xoaItem, setXoaItem] = useState(null)
 const [deleting, setDeleting] = useState(false)
 const [toast, setToast] = useState(null)
 const [hoveredRow, setHoveredRow] = useState(null)

 const showToast = (msg, type = 'success') => setToast({ msg, type })

 const fetchData = useCallback(async () => {
 setLoading(true)
 try {
 const [spRes, dmRes] = await Promise.all([sanPhamAPI.getAll(), danhMucAPI.getAll()])
 setProducts(Array.isArray(spRes.data) ? spRes.data : [])
 setDanhMucs(Array.isArray(dmRes.data) ? dmRes.data : [])
 } catch {
 showToast('Không thể tải dữ liệu', 'error')
 } finally {
 setLoading(false)
 }
 }, [])

 useEffect(() => { fetchData() }, [fetchData])

 // Lọc
 const filtered = products.filter(p => {
 const matchSearch = !search ||
 p.ten_san_pham.toLowerCase().includes(search.toLowerCase()) ||
 p.ma_san_pham.toLowerCase().includes(search.toLowerCase())
 const matchTT = !filterTrangThai || String(p.trang_thai) === filterTrangThai
 const matchDM = !filterDanhMuc || (p.danh_muc_id?._id || p.danh_muc_id) === filterDanhMuc
 return matchSearch && matchTT && matchDM
 })

 const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
 const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

 const handleSearch = (v) => { setSearch(v); setPage(1) }
 const handleFilter = (k, v) => { if (k === 'tt') { setFilterTrangThai(v); setPage(1) } else { setFilterDanhMuc(v); setPage(1) } }

 const openAdd = () => { setEditItem(null); setModalOpen(true) }
 const openEdit = (item) => { setEditItem(item); setModalOpen(true) }

 const handleDelete = async () => {
 setDeleting(true)
 try {
 await sanPhamAPI.delete(xoaItem._id)
 showToast('Đã xóa sản phẩm!')
 setXoaItem(null)
 fetchData()
 } catch {
 showToast('Xóa thất bại', 'error')
 } finally {
 setDeleting(false)
 }
 }

 const handleSaved = (msg) => { showToast(msg); fetchData() }

 const discount = (p) => p.gia_goc && p.gia_goc > p.gia_ban
 ? Math.round(((p.gia_goc - p.gia_ban) / p.gia_goc) * 100)
 : 0

 return (
 <div className="admin-layout flex h-screen overflow-hidden text-gray-800 bg-[#f8f9fc] transition-colors duration-200" style={{ fontFamily: "'Inter', sans-serif" }}>
 <AdminSidebar />
 <main className="flex-1 flex flex-col overflow-hidden">
 <AdminTopbar />
 <div className="flex-1 overflow-y-auto px-6 py-[22px]">

 {/* Header */}
 <div className="flex items-center gap-3 mb-5 flex-wrap animate-slide-up">
 <div className="flex-1">
 <h1 className="text-[22px] font-semibold text-gray-900">Quản Lý Sản Phẩm</h1>
 <p className="text-xs text-gray-400 mt-0.5">{filtered.length} sản phẩm</p>
 </div>
 <button
 onClick={fetchData}
 className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 transition-all duration-150"
 >
 <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Làm mới
 </button>
 <button
 onClick={openAdd}
 className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-[7px] px-4 py-[7px] text-xs font-medium
 hover:from-blue-700 hover:to-blue-600 hover:shadow-[0_4px_14px_rgba(37,99,235,0.4)]
 hover:scale-105 active:scale-95 transition-all duration-200"
 >
 <Plus size={14} /> Thêm sản phẩm
 </button>
 </div>

 {/* Thống kê nhanh */}
 <div className="grid grid-cols-4 gap-3.5 mb-5">
 {[
 { label: 'Tổng sản phẩm', val: products.length, color: 'blue', icon: <Package size={15} color="#2563eb" />, bg: '#eff4ff' },
 { label: 'Đang bán', val: products.filter(p => p.trang_thai).length, color: 'green', icon: <Check size={15} color="#16a34a" />, bg: '#f0fdf4' },
 { label: 'Ngừng bán', val: products.filter(p => !p.trang_thai).length, color: 'gray', icon: <X size={15} color="#6b7280" />, bg: '#f3f4f6' },
 { label: 'Sắp hết hàng', val: products.filter(p => p.so_luong_ton > 0 && p.so_luong_ton <= 10).length, color: 'amber', icon: <AlertTriangle size={15} color="#d97706" />, bg: '#fffbeb' },
 ].map((s, i) => (
 <div
 key={s.label}
 className="admin-card bg-white rounded-[10px] border border-gray-200 p-4 shadow-sm animate-slide-up
 transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-default"
 style={{ animationDelay: `${i * 60}ms` }}
 >
 <div className="flex justify-between items-start mb-2">
 <span className="text-xs text-gray-500">{s.label}</span>
 <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: s.bg }}>
 {s.icon}
 </div>
 </div>
 <div className="text-2xl font-semibold text-gray-900">{s.val}</div>
 </div>
 ))}
 </div>

 {/* Bộ lọc */}
 <div className="admin-card bg-white rounded-[10px] border border-gray-200 p-4 mb-4 animate-slide-up shadow-sm" style={{ animationDelay: '80ms' }}>
 <div className="flex gap-3 flex-wrap">
 {/* Tìm kiếm */}
 <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 h-9 flex-1 min-w-[200px]
 focus-within:border-blue-400 focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] transition-all">
 <Search size={13} color="#9ca3af" />
 <input
 type="text" value={search}
 onChange={e => handleSearch(e.target.value)}
 placeholder="Tìm tên hoặc mã sản phẩm..."
 className="bg-transparent outline-none text-sm text-gray-600 placeholder-gray-400 w-full"
 />
 {search && (
 <button onClick={() => handleSearch('')} className="text-gray-400 hover:text-gray-600">
 <X size={13} />
 </button>
 )}
 </div>

 {/* Lọc trạng thái */}
 <div className="flex items-center gap-2">
 <Filter size={13} color="#9ca3af" />
 <select
 value={filterTrangThai}
 onChange={e => handleFilter('tt', e.target.value)}
 className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-gray-50 outline-none
 focus:border-blue-400 transition-all cursor-pointer"
 >
 {TRANG_THAI_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
 </select>
 </div>

 {/* Lọc danh mục */}
 <div className="flex items-center gap-2">
 <Tag size={13} color="#9ca3af" />
 <select
 value={filterDanhMuc}
 onChange={e => handleFilter('dm', e.target.value)}
 className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-gray-50 outline-none
 focus:border-blue-400 transition-all cursor-pointer"
 >
 <option value="">Tất cả danh mục</option>
 {danhMucs.map(dm => <option key={dm._id} value={dm._id}>{dm.ten_danh_muc}</option>)}
 </select>
 </div>

 {(search || filterTrangThai || filterDanhMuc) && (
 <button
 onClick={() => { setSearch(''); setFilterTrangThai(''); setFilterDanhMuc(''); setPage(1) }}
 className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 border border-red-200 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-all"
 >
 <X size={12} /> Xóa bộ lọc
 </button>
 )}
 </div>
 </div>

 {/* Bảng sản phẩm */}
 <div className="admin-card bg-white rounded-[10px] border border-gray-200 shadow-sm overflow-hidden animate-slide-up" style={{ animationDelay: '120ms' }}>
 <div className="overflow-x-auto">
 <table className="w-full border-collapse table-fixed min-w-[700px]">
 <colgroup>
 <col style={{ width: '10%' }} /> {/* Mã SP */}
 <col style={{ width: '30%' }} /> {/* Sản phẩm */}
 <col style={{ width: '14%' }} /> {/* Danh mục */}
 <col style={{ width: '14%' }} /> {/* Giá bán */}
 <col style={{ width: '10%' }} /> {/* Tồn kho */}
 <col style={{ width: '13%' }} /> {/* Trạng thái */}
 <col style={{ width: '9%' }} /> {/* Thao tác */}
 </colgroup>
 <thead>
 <tr className="bg-gray-50 border-b border-gray-100">
 {['Mã SP', 'Sản phẩm', 'Danh mục', 'Giá bán', 'Tồn kho', 'Trạng thái', 'Thao tác'].map(h => (
 <th key={h} className="text-[10px] uppercase tracking-[0.5px] text-gray-400 font-medium px-4 py-3 text-left whitespace-nowrap">
 {h}
 </th>
 ))}
 </tr>
 </thead>
 <tbody>
 {loading
 ? Array(5).fill(0).map((_, i) => <SkeletonRow key={i} />)
 : paginated.length === 0
 ? (
 <tr>
 <td colSpan={7} className="text-center py-16">
 <Package size={40} className="mx-auto text-gray-200 mb-3" />
 <p className="text-sm text-gray-400 font-medium">Không tìm thấy sản phẩm nào</p>
 <p className="text-xs text-gray-300 mt-1">Thử thay đổi bộ lọc hoặc thêm sản phẩm mới</p>
 </td>
 </tr>
 )
 : paginated.map((p, i) => {
 const disc = discount(p)
 return (
 <tr
 key={p._id}
 className="border-b border-gray-100 transition-all duration-150 animate-slide-in-right"
 style={{
 background: hoveredRow === p._id ? '#f8faff' : 'transparent',
 animationDelay: `${i * 40}ms`,
 }}
 onMouseEnter={() => setHoveredRow(p._id)}
 onMouseLeave={() => setHoveredRow(null)}
 >
 <td className="px-4 py-3 text-[11px] text-gray-400 font-mono">{p.ma_san_pham}</td>
 <td className="px-4 py-3">
 <div className="flex items-center gap-3">
 {/* Ảnh sản phẩm */}
 <div
 className="w-9 h-9 rounded-lg overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center flex-shrink-0 border border-gray-200 transition-transform duration-200"
 style={{ transform: hoveredRow === p._id ? 'scale(1.1) rotate(-2deg)' : 'scale(1)' }}
 >
 {p.hinh_anh
 ? <img src={p.hinh_anh} alt={p.ten_san_pham} className="w-full h-full object-cover" />
 : <ImageIcon size={16} className="text-gray-300" />
 }
 </div>
 <div className="min-w-0">
 <p className="text-xs font-medium text-gray-900 truncate max-w-[180px]">{p.ten_san_pham}</p>
 {disc > 0 && (
 <span className="inline-block mt-0.5 px-1.5 py-0.5 bg-red-100 text-red-600 text-[10px] font-semibold rounded">
 -{disc}%
 </span>
 )}
 </div>
 </div>
 </td>
 <td className="px-4 py-3">
 <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[11px] font-medium">
 <Tag size={10} />
 {p.danh_muc_id?.ten_danh_muc || '—'}
 </span>
 </td>
 <td className="px-4 py-3">
 <p className="text-xs font-semibold text-gray-900">{formatVND(p.gia_ban)}</p>
 {p.gia_goc && (
 <p className="text-[11px] text-gray-400 line-through">{formatVND(p.gia_goc)}</p>
 )}
 </td>
 <td className="px-4 py-3">
 <span className={`text-xs font-medium ${
 p.so_luong_ton === 0 ? 'text-red-500' :
 p.so_luong_ton <= 10 ? 'text-amber-600' : 'text-gray-700'
 }`}>
 {p.so_luong_ton === 0 ? 'Hết hàng' : `${p.so_luong_ton} sp`}
 </span>
 </td>
 <td className="px-4 py-3">
 <TrangThaiBadge active={p.trang_thai} />
 </td>
 <td className="px-4 py-3">
 <div className="flex items-center gap-1">
 <button
 onClick={() => openEdit(p)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-blue-50 hover:text-blue-600 transition-all duration-150 hover:scale-110"
 title="Chỉnh sửa"
 >
 <Edit2 size={14} />
 </button>
 <button
 onClick={() => setXoaItem(p)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-red-50 hover:text-red-600 transition-all duration-150 hover:scale-110"
 title="Xóa"
 >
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
 Hiển thị {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length} sản phẩm
 </span>
 <div className="flex items-center gap-1">
 <button
 disabled={page <= 1}
 onClick={() => setPage(p => p - 1)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed
 transition-all duration-150 border border-gray-200 bg-white"
 >
 <ChevronLeft size={14} />
 </button>
 {Array.from({ length: totalPages }, (_, i) => i + 1)
 .filter(n => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
 .reduce((acc, n, i, arr) => {
 if (i > 0 && n - arr[i - 1] > 1) acc.push('...')
 acc.push(n)
 return acc
 }, [])
 .map((n, i) => n === '...'
 ? <span key={`dot-${i}`} className="px-1 text-gray-400 text-xs">···</span>
 : (
 <button
 key={n}
 onClick={() => setPage(n)}
 className={`w-8 h-8 rounded-lg text-xs font-medium transition-all duration-150
 ${page === n
 ? 'bg-blue-600 text-white shadow-sm'
 : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'
 }`}
 >
 {n}
 </button>
 )
 )
 }
 <button
 disabled={page >= totalPages}
 onClick={() => setPage(p => p + 1)}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed
 transition-all duration-150 border border-gray-200 bg-white"
 >
 <ChevronRight size={14} />
 </button>
 </div>
 </div>
 )}
 </div>

 </div>
 </main>

 {/* Modals */}
 <SanPhamModal
 open={modalOpen}
 onClose={() => setModalOpen(false)}
 editItem={editItem}
 danhMucs={danhMucs}
 onSaved={handleSaved}
 />
 <XoaModal
 open={!!xoaItem}
 item={xoaItem}
 onClose={() => setXoaItem(null)}
 onConfirm={handleDelete}
 deleting={deleting}
 />

 {/* Toast */}
 {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
 </div>
 )
}
