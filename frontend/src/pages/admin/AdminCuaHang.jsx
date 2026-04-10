import { useState } from 'react'
import {
 Store, Image, Layout, Search, Share2, Save, Plus, Trash2, CheckCircle,
 Globe, Phone, Mail, MapPin, Facebook, Instagram, Youtube, Twitter,
 ChevronUp, ChevronDown, Eye, EyeOff, ToggleLeft, ToggleRight, Upload,
 Palette, Star, Grid, List, ShoppingBag, Package, Tag, AlertCircle
} from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'

const TABS = [
 { id: 'info', label: 'Thông tin cửa hàng', icon: Store },
 { id: 'banner', label: 'Banner & Slider', icon: Image },
 { id: 'layout', label: 'Bố cục trang chủ', icon: Layout },
 { id: 'seo', label: 'SEO', icon: Search },
 { id: 'social', label: 'Mạng xã hội', icon: Share2 },
]

const INIT_BANNERS = [
 { id: 1, title: 'Sale Tết 2025', subtitle: 'Giảm đến 50% toàn bộ sản phẩm', image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&q=80', link: '/khuyen-mai', active: true },
 { id: 2, title: 'Laptop Gaming Mới Về', subtitle: 'Hiệu năng vượt trội - Thiết kế đỉnh cao', image: 'https://images.unsplash.com/photo-1593640408182-31c228bcc7df?w=800&q=80', link: '/san-pham', active: true },
 { id: 3, title: 'Phụ kiện chính hãng', subtitle: 'Bảo hành 12 tháng - Giao hàng miễn phí', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', link: '/san-pham', active: false },
]

const INIT_LAYOUT = [
 { id: 'hero', label: 'Banner chính (Hero)', enabled: true, locked: true },
 { id: 'featured_cats', label: 'Danh mục nổi bật', enabled: true, locked: false },
 { id: 'flash_sale', label: 'Flash Sale', enabled: true, locked: false },
 { id: 'new_products', label: 'Sản phẩm mới', enabled: true, locked: false },
 { id: 'bestseller', label: 'Bán chạy nhất', enabled: true, locked: false },
 { id: 'blog_section', label: 'Bài viết nổi bật', enabled: false, locked: false },
 { id: 'brand_logos', label: 'Thương hiệu đối tác', enabled: false, locked: false },
]

function Toast({ message }) {
 return (
 <div className="fixed top-5 right-5 z-[9999] bg-green-500 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 animate-slide-in-right">
 <CheckCircle size={16} />
 <span className="text-sm font-medium">{message}</span>
 </div>
 )
}

function SectionCard({ title, description, icon: Icon, children }) {
 return (
 <div className="admin-card bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
 <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
 <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
 <Icon size={16} className="text-blue-600" />
 </div>
 <div>
 <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
 {description && <p className="text-xs text-gray-500">{description}</p>}
 </div>
 </div>
 <div className="p-6">{children}</div>
 </div>
 )
}

function InputField({ label, value, onChange, placeholder, type = 'text', icon: Icon, hint }) {
 return (
 <div>
 <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>
 <div className="relative">
 {Icon && <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />}
 <input type={type} value={value} onChange={e => onChange(e.target.value)}
 placeholder={placeholder}
 className={`w-full border border-gray-200 rounded-xl py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 ${Icon ? 'pl-9 pr-3' : 'px-3'}`} />
 </div>
 {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
 </div>
 )
}

// ──────── Tab: Thông tin cửa hàng ────────
function TabInfo({ data, setData }) {
 const set = (k, v) => setData(d => ({ ...d, [k]: v }))
 return (
 <div className="space-y-5">
 <SectionCard title="Thông tin chung" icon={Store}>
 <div className="grid grid-cols-2 gap-4">
 <InputField label="Tên cửa hàng" value={data.name} onChange={v => set('name', v)} placeholder="TechParts" />
 <InputField label="Tagline" value={data.tagline} onChange={v => set('tagline', v)} placeholder="Công nghệ – Giá tốt – Tin cậy" />
 <div className="col-span-2">
 <label className="text-xs font-medium text-gray-600 mb-1 block">Mô tả cửa hàng</label>
 <textarea value={data.description} onChange={e => set('description', e.target.value)} rows={3}
 className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 resize-none"
 placeholder="Mô tả ngắn về cửa hàng..." />
 </div>
 <InputField label="Logo URL" value={data.logo} onChange={v => set('logo', v)} placeholder="https://..." icon={Image} />
 <InputField label="Favicon URL" value={data.favicon} onChange={v => set('favicon', v)} placeholder="https://..." icon={Image} />
 </div>
 </SectionCard>

 <SectionCard title="Thông tin liên hệ" icon={Phone}>
 <div className="grid grid-cols-2 gap-4">
 <InputField label="Số điện thoại" value={data.phone} onChange={v => set('phone', v)} placeholder="0123 456 789" icon={Phone} />
 <InputField label="Email" value={data.email} onChange={v => set('email', v)} placeholder="contact@techparts.vn" icon={Mail} type="email" />
 <div className="col-span-2">
 <InputField label="Địa chỉ" value={data.address} onChange={v => set('address', v)} placeholder="123 Đường ABC, Quận 1, TP.HCM" icon={MapPin} />
 </div>
 <InputField label="Website" value={data.website} onChange={v => set('website', v)} placeholder="https://techparts.vn" icon={Globe} />
 <InputField label="Giờ mở cửa" value={data.hours} onChange={v => set('hours', v)} placeholder="08:00 – 21:00 hàng ngày" />
 </div>
 </SectionCard>

 <SectionCard title="Cài đặt chính sách" icon={AlertCircle} description="Hiển thị ở footer và trang checkout">
 <div className="grid grid-cols-2 gap-4">
 <InputField label="Miễn phí vận chuyển từ (VNĐ)" value={data.freeShipFrom} onChange={v => set('freeShipFrom', v)} placeholder="500000" />
 <InputField label="Thời gian giao hàng" value={data.deliveryTime} onChange={v => set('deliveryTime', v)} placeholder="2-3 ngày làm việc" />
 <InputField label="Chính sách đổi trả" value={data.returnPolicy} onChange={v => set('returnPolicy', v)} placeholder="7 ngày đổi trả miễn phí" />
 <InputField label="Bảo hành" value={data.warranty} onChange={v => set('warranty', v)} placeholder="12 tháng chính hãng" />
 </div>
 </SectionCard>
 </div>
 )
}

// ──────── Tab: Banner ────────
function TabBanner({ banners, setBanners }) {
 const [editing, setEditing] = useState(null)

 function addBanner() {
 const nb = { id: Date.now(), title: '', subtitle: '', image: '', link: '/', active: true }
 setBanners(b => [...b, nb])
 setEditing(nb.id)
 }

 function updateBanner(id, k, v) {
 setBanners(b => b.map(x => x.id === id ? { ...x, [k]: v } : x))
 }

 function deleteBanner(id) {
 setBanners(b => b.filter(x => x.id !== id))
 }

 function move(id, dir) {
 setBanners(prev => {
 const arr = [...prev]
 const idx = arr.findIndex(x => x.id === id)
 const target = idx + dir
 if (target < 0 || target >= arr.length) return arr
 ;[arr[idx], arr[target]] = [arr[target], arr[idx]]
 return arr
 })
 }

 return (
 <div className="space-y-4">
 <div className="flex items-center justify-between">
 <p className="text-sm text-gray-500">{banners.length} banner · Kéo thả để sắp xếp thứ tự hiển thị</p>
 <button onClick={addBanner}
 className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white rounded-xl hover:opacity-90 transition-all"
 style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
 <Plus size={14} />Thêm banner
 </button>
 </div>

 {banners.map((b, idx) => (
 <div key={b.id} className="admin-card bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
 {/* Preview bar */}
 <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-100">
 <div className="w-16 h-10 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
 {b.image ? <img src={b.image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Image size={14} className="text-gray-400" /></div>}
 </div>
 <div className="flex-1 min-w-0">
 <div className="text-sm font-medium text-gray-900 truncate">{b.title || 'Banner ' + (idx + 1)}</div>
 <div className="text-xs text-gray-500 truncate">{b.subtitle}</div>
 </div>
 <div className="flex items-center gap-1">
 {/* Active toggle */}
 <button onClick={() => updateBanner(b.id, 'active', !b.active)}
 className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${b.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
 {b.active ? <Eye size={11} /> : <EyeOff size={11} />}
 {b.active ? 'Hiện' : 'Ẩn'}
 </button>
 <button onClick={() => move(b.id, -1)} disabled={idx === 0}
 className="p-1.5 hover:bg-gray-200 rounded-lg disabled:opacity-40 transition-colors">
 <ChevronUp size={14} />
 </button>
 <button onClick={() => move(b.id, 1)} disabled={idx === banners.length - 1}
 className="p-1.5 hover:bg-gray-200 rounded-lg disabled:opacity-40 transition-colors">
 <ChevronDown size={14} />
 </button>
 <button onClick={() => setEditing(editing === b.id ? null : b.id)}
 className="px-2 py-1 text-xs border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
 {editing === b.id ? 'Thu gọn' : 'Sửa'}
 </button>
 <button onClick={() => deleteBanner(b.id)}
 className="p-1.5 hover:bg-red-50 rounded-lg transition-colors">
 <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
 </button>
 </div>
 </div>

 {editing === b.id && (
 <div className="p-4 grid grid-cols-2 gap-3">
 <InputField label="Tiêu đề" value={b.title} onChange={v => updateBanner(b.id, 'title', v)} placeholder="Tiêu đề banner" />
 <InputField label="Phụ đề" value={b.subtitle} onChange={v => updateBanner(b.id, 'subtitle', v)} placeholder="Mô tả ngắn" />
 <div className="col-span-2">
 <InputField label="URL ảnh" value={b.image} onChange={v => updateBanner(b.id, 'image', v)} placeholder="https://..." icon={Image} />
 </div>
 <InputField label="Liên kết (link)" value={b.link} onChange={v => updateBanner(b.id, 'link', v)} placeholder="/san-pham" />
 </div>
 )}
 </div>
 ))}
 </div>
 )
}

// ──────── Tab: Bố cục ────────
function TabLayout({ sections, setSections }) {
 function toggle(id) {
 setSections(s => s.map(x => x.id === id && !x.locked ? { ...x, enabled: !x.enabled } : x))
 }
 function move(id, dir) {
 setSections(prev => {
 const arr = [...prev]
 const idx = arr.findIndex(x => x.id === id)
 const target = idx + dir
 if (target < 0 || target >= arr.length) return arr
 ;[arr[idx], arr[target]] = [arr[target], arr[idx]]
 return arr
 })
 }

 const ICONS = { hero: Star, featured_cats: Grid, flash_sale: Tag, new_products: Package, bestseller: ShoppingBag, blog_section: List, brand_logos: Globe }

 return (
 <div className="space-y-4">
 <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
 <AlertCircle size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
 <div className="text-sm text-blue-700">
 Sắp xếp thứ tự và bật/tắt các section trên trang chủ. Kéo lên/xuống để đổi vị trí.
 </div>
 </div>

 <div className="admin-card bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
 {sections.map((s, idx) => {
 const Icon = ICONS[s.id] || Layout
 return (
 <div key={s.id} className={`flex items-center gap-4 px-5 py-4 border-b border-gray-50 last:border-0 transition-colors ${s.enabled ? '' : 'opacity-50'}`}>
 <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
 <Icon size={15} className="text-gray-600" />
 </div>
 <div className="flex-1">
 <div className="text-sm font-medium text-gray-900">{s.label}</div>
 {s.locked && <div className="text-xs text-gray-400">Section bắt buộc</div>}
 </div>
 <div className="flex items-center gap-2">
 <button onClick={() => move(s.id, -1)} disabled={idx === 0 || s.locked}
 className="p-1 hover:bg-gray-100 rounded disabled:opacity-30 transition-colors">
 <ChevronUp size={15} />
 </button>
 <button onClick={() => move(s.id, 1)} disabled={idx === sections.length - 1 || s.locked}
 className="p-1 hover:bg-gray-100 rounded disabled:opacity-30 transition-colors">
 <ChevronDown size={15} />
 </button>
 <button onClick={() => toggle(s.id)} disabled={s.locked}
 className={`relative w-10 h-[22px] rounded-full transition-colors disabled:opacity-40 ${s.enabled ? 'bg-blue-600' : 'bg-gray-200'}`}>
 <span className={`absolute top-[3px] left-[3px] w-4 h-4 bg-white rounded-full shadow transition-transform ${s.enabled ? 'translate-x-[18px]' : ''}`} />
 </button>
 </div>
 </div>
 )
 })}
 </div>
 </div>
 )
}

// ──────── Tab: SEO ────────
function TabSEO({ data, setData }) {
 const set = (k, v) => setData(d => ({ ...d, [k]: v }))
 const titleLen = data.metaTitle?.length || 0
 const descLen = data.metaDesc?.length || 0

 return (
 <div className="space-y-5">
 <SectionCard title="Meta tags" icon={Search} description="Hiển thị trên kết quả tìm kiếm Google">
 <div className="space-y-4">
 <div>
 <label className="text-xs font-medium text-gray-600 mb-1 flex items-center justify-between">
 <span>Tiêu đề trang (Meta Title)</span>
 <span className={`${titleLen > 60 ? 'text-red-500' : 'text-gray-400'}`}>{titleLen}/60</span>
 </label>
 <input value={data.metaTitle} onChange={e => set('metaTitle', e.target.value)}
 className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
 placeholder="TechParts – Linh kiện & Phụ kiện Công nghệ Chính Hãng" />
 </div>
 <div>
 <label className="text-xs font-medium text-gray-600 mb-1 flex items-center justify-between">
 <span>Mô tả (Meta Description)</span>
 <span className={`${descLen > 160 ? 'text-red-500' : 'text-gray-400'}`}>{descLen}/160</span>
 </label>
 <textarea value={data.metaDesc} onChange={e => set('metaDesc', e.target.value)} rows={3}
 className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 resize-none"
 placeholder="Mua linh kiện, phụ kiện máy tính chính hãng tại TechParts. Giá tốt, bảo hành uy tín, giao hàng toàn quốc." />
 </div>
 <InputField label="Từ khóa (Keywords)" value={data.keywords} onChange={v => set('keywords', v)}
 placeholder="linh kiện máy tính, phụ kiện công nghệ, laptop gaming, ram ddr5..." icon={Tag}
 hint="Phân cách bằng dấu phẩy" />
 </div>
 </SectionCard>

 <SectionCard title="Google Search Console" icon={Globe}>
 <div className="space-y-4">
 <InputField label="Google Site Verification" value={data.googleVerify} onChange={v => set('googleVerify', v)}
 placeholder="google-site-verification=..." hint="Lấy từ Google Search Console → Xác minh quyền sở hữu" />
 <InputField label="Google Analytics ID" value={data.gaId} onChange={v => set('gaId', v)}
 placeholder="G-XXXXXXXXXX" />
 <InputField label="Facebook Pixel ID" value={data.fbPixel} onChange={v => set('fbPixel', v)}
 placeholder="123456789012345" />
 </div>
 </SectionCard>

 {/* Preview */}
 <SectionCard title="Xem trước kết quả tìm kiếm" icon={Eye}>
 <div className="bg-gray-50 rounded-xl p-4 font-sans">
 <div className="text-xs text-gray-500 mb-1">techparts.vn</div>
 <div className="text-[17px] text-blue-700 font-medium leading-snug hover:underline cursor-pointer">
 {data.metaTitle || 'TechParts – Linh kiện & Phụ kiện Công nghệ Chính Hãng'}
 </div>
 <div className="text-sm text-gray-600 mt-1 leading-relaxed">
 {data.metaDesc || 'Mua linh kiện, phụ kiện máy tính chính hãng tại TechParts. Giá tốt, bảo hành uy tín, giao hàng toàn quốc.'}
 </div>
 </div>
 </SectionCard>
 </div>
 )
}

// ──────── Tab: Mạng xã hội ────────
function TabSocial({ data, setData }) {
 const set = (k, v) => setData(d => ({ ...d, [k]: v }))
 const PLATFORMS = [
 { key: 'facebook', label: 'Facebook', icon: Facebook, color: '#1877f2', placeholder: 'https://facebook.com/techparts' },
 { key: 'instagram', label: 'Instagram', icon: Instagram, color: '#e1306c', placeholder: 'https://instagram.com/techparts' },
 { key: 'youtube', label: 'YouTube', icon: Youtube, color: '#ff0000', placeholder: 'https://youtube.com/@techparts' },
 { key: 'twitter', label: 'Twitter / X', icon: Twitter, color: '#1da1f2', placeholder: 'https://twitter.com/techparts' },
 { key: 'tiktok', label: 'TikTok', icon: Share2, color: '#000000', placeholder: 'https://tiktok.com/@techparts' },
 { key: 'zalo', label: 'Zalo', icon: Phone, color: '#0068ff', placeholder: 'https://zalo.me/techparts' },
 ]

 return (
 <div className="space-y-5">
 <SectionCard title="Liên kết mạng xã hội" icon={Share2} description="Hiển thị ở footer cửa hàng">
 <div className="space-y-3">
 {PLATFORMS.map(({ key, label, icon: Icon, color, placeholder }) => (
 <div key={key} className="flex items-center gap-3">
 <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: color + '20' }}>
 <Icon size={16} style={{ color }} />
 </div>
 <div className="flex-1">
 <input value={data[key] || ''} onChange={e => set(key, e.target.value)}
 className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
 placeholder={placeholder} />
 </div>
 </div>
 ))}
 </div>
 </SectionCard>

 <SectionCard title="Nút chia sẻ trên sản phẩm" icon={Share2} description="Hiển thị nút chia sẻ trên trang sản phẩm">
 <div className="space-y-2">
 {['Facebook', 'Twitter', 'Zalo', 'Copy link'].map(item => (
 <label key={item} className="flex items-center gap-3 cursor-pointer group">
 <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-blue-600 border-gray-300" />
 <span className="text-sm text-gray-700 group-hover:text-gray-900">{item}</span>
 </label>
 ))}
 </div>
 </SectionCard>
 </div>
 )
}

// ──────── Main ────────
export default function AdminCuaHang() {
 const [activeTab, setActiveTab] = useState('info')
 const [toast, setToast] = useState(false)
 const [saving, setSaving] = useState(false)

 const [storeInfo, setStoreInfo] = useState({
 name: 'TechParts',
 tagline: 'Công nghệ – Giá tốt – Tin cậy',
 description: 'Chuyên cung cấp linh kiện máy tính, phụ kiện công nghệ chính hãng với giá tốt nhất thị trường.',
 logo: '',
 favicon: '',
 phone: '0347 693 278',
 email: 'support@techparts.vn',
 address: '123 Nguyễn Văn Linh, Quận 7, TP.HCM',
 website: 'https://techparts.vn',
 hours: '08:00 – 21:00 hàng ngày',
 freeShipFrom: '500000',
 deliveryTime: '2-3 ngày làm việc',
 returnPolicy: '7 ngày đổi trả miễn phí',
 warranty: '12 tháng chính hãng',
 })
 const [banners, setBanners] = useState(INIT_BANNERS)
 const [sections, setSections] = useState(INIT_LAYOUT)
 const [seoData, setSeoData] = useState({
 metaTitle: 'TechParts – Linh kiện & Phụ kiện Công nghệ Chính Hãng',
 metaDesc: 'Mua linh kiện, phụ kiện máy tính chính hãng tại TechParts. Giá tốt, bảo hành uy tín, giao hàng toàn quốc.',
 keywords: 'linh kiện máy tính, phụ kiện công nghệ, laptop gaming, ram ddr5',
 googleVerify: '',
 gaId: '',
 fbPixel: '',
 })
 const [socialData, setSocialData] = useState({
 facebook: 'https://facebook.com/techparts',
 instagram: '',
 youtube: '',
 twitter: '',
 tiktok: '',
 zalo: '',
 })

 function handleSave() {
 setSaving(true)
 setTimeout(() => {
 setSaving(false)
 setToast(true)
 setTimeout(() => setToast(false), 3000)
 }, 800)
 }

 return (
 <div className="admin-layout flex h-screen bg-gray-50 overflow-hidden transition-colors duration-200">
 <AdminSidebar />
 <div className="flex-1 flex flex-col min-w-0">
 <AdminTopbar />
 <main className="flex-1 overflow-y-auto p-6">
 {toast && <Toast message="Đã lưu cài đặt cửa hàng!" />}

 {/* Header */}
 <div className="flex items-center justify-between mb-6">
 <div>
 <h1 className="text-xl font-bold text-gray-900">Cửa hàng online</h1>
 <p className="text-sm text-gray-500 mt-0.5">Quản lý thông tin, giao diện và cài đặt cửa hàng</p>
 </div>
 <button onClick={handleSave} disabled={saving}
 className="flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-xl shadow hover:opacity-90 transition-all disabled:opacity-70"
 style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
 <Save size={15} />
 {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
 </button>
 </div>

 {/* Tabs */}
 <div className="flex gap-1 bg-white border border-gray-100 rounded-2xl p-1 shadow-sm mb-6 overflow-x-auto">
 {TABS.map(({ id, label, icon: Icon }) => (
 <button key={id} onClick={() => setActiveTab(id)}
 className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
 activeTab === id
 ? 'bg-blue-600 text-white shadow'
 : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
 }`}>
 <Icon size={14} />
 {label}
 </button>
 ))}
 </div>

 {/* Tab content */}
 {activeTab === 'info' && <TabInfo data={storeInfo} setData={setStoreInfo} />}
 {activeTab === 'banner' && <TabBanner banners={banners} setBanners={setBanners} />}
 {activeTab === 'layout' && <TabLayout sections={sections} setSections={setSections} />}
 {activeTab === 'seo' && <TabSEO data={seoData} setData={setSeoData} />}
 {activeTab === 'social' && <TabSocial data={socialData} setData={setSocialData} />}
 </main>
 </div>
 </div>
 )
}
