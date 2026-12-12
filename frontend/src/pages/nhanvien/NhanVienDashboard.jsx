import { useState } from 'react'
import { Calendar, FileBarChart2, Send, AlertTriangle, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import NhanVienSidebar from '../../components/admin/NhanVienSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import {
  useIsMobile, useDashboard, statCards, StatCard, Card, CardHead,
  DoanhThuChart, NgayBanCard, TyLeQuayLaiCard, SPBanChayCard,
} from '../../components/admin/dashboard/DashboardWidgets'
import { ROLES } from '../../config/roles'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const ACCENT = ROLES.staff.colors['--accent']

/* ─── Quick Report Widget ─── */
const LOAI_OPTS = [
 { value: 'su_co', label: 'Sự cố', color: '#ef4444', bg: '#fef2f2' },
 { value: 'de_xuat', label: 'Đề xuất', color: '#16a34a', bg: '#f0fdf4' },
 { value: 'cap_nhat', label: 'Cập nhật', color: '#2563eb', bg: '#eff4ff' },
 { value: 'khac', label: 'Khác', color: '#6b7280', bg: '#f9fafb' },
]
const MUC_DO_OPTS = [
 { value: 'thap', label: 'Thấp' },
 { value: 'trung', label: 'Trung bình' },
 { value: 'cao', label: 'Cao' },
 { value: 'khan_cap', label: 'Khẩn cấp' },
]

function QuickReportCard() {
 const { user } = useAuth()
 const [tieu_de, setTieuDe] = useState('')
 const [noi_dung, setNoiDung] = useState('')
 const [loai, setLoai] = useState('su_co')
 const [muc_do, setMucDo] = useState('trung')
 const [sending, setSending] = useState(false)
 const [sent, setSent] = useState(false)

 const loaiCfg = LOAI_OPTS.find(l => l.value === loai)

 const handleSend = async () => {
  if (!tieu_de.trim() || !noi_dung.trim()) return
  setSending(true)
  try {
   await api.post('/bao-cao', {
    tieu_de: tieu_de.trim(),
    noi_dung: noi_dung.trim(),
    loai,
    muc_do,
    nhan_vien_id: user?._id || null,
    ten_nhan_vien: user?.ho_ten || 'Nhân viên',
   })
   setSent(true)
   setTieuDe(''); setNoiDung('')
   setTimeout(() => setSent(false), 3000)
  } catch {
   // silent fail
  } finally {
   setSending(false)
  }
 }

 return (
  <Card>
   <CardHead
    title="Gửi Báo Cáo Nhanh"
    extra={
     <Link to="/nhan-vien/bao-cao"
      className="flex items-center gap-1 text-[11px] text-indigo-600 hover:underline">
      Xem tất cả <ChevronRight size={12} />
     </Link>
    }
   />

   {sent ? (
    <div className="flex flex-col items-center py-6 animate-fade-in">
     <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
       <path d="M5 13l4 4L19 7" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
     </div>
     <p className="text-sm font-semibold text-gray-800">Đã gửi thành công!</p>
     <p className="text-xs text-gray-400 mt-1">Admin sẽ phản hồi sớm nhất có thể.</p>
    </div>
   ) : (
    <div className="flex flex-col gap-3">
     {/* Loại + Mức độ */}
     <div className="flex gap-2">
      <div className="flex-1">
       <label className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.5px] mb-1 block">Loại</label>
       <select value={loai} onChange={e => setLoai(e.target.value)}
        className="w-full border border-gray-200 rounded-[7px] px-2.5 py-1.5 text-xs bg-gray-50
        outline-none focus:border-indigo-400 focus:bg-white transition-all">
        {LOAI_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
       </select>
      </div>
      <div className="flex-1">
       <label className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.5px] mb-1 block">Mức độ</label>
       <select value={muc_do} onChange={e => setMucDo(e.target.value)}
        className="w-full border border-gray-200 rounded-[7px] px-2.5 py-1.5 text-xs bg-gray-50
        outline-none focus:border-indigo-400 focus:bg-white transition-all">
        {MUC_DO_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
       </select>
      </div>
     </div>

     {/* Tiêu đề */}
     <div>
      <label className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.5px] mb-1 block">Tiêu đề</label>
      <input value={tieu_de} onChange={e => setTieuDe(e.target.value)}
       placeholder="Mô tả ngắn về báo cáo..."
       className="w-full border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs bg-gray-50
       outline-none focus:border-indigo-400 focus:bg-white transition-all" />
     </div>

     {/* Nội dung */}
     <div>
      <label className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.5px] mb-1 block">Nội dung</label>
      <textarea value={noi_dung} onChange={e => setNoiDung(e.target.value)}
       placeholder="Chi tiết báo cáo..."
       rows={3}
       className="w-full border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs bg-gray-50 resize-none
       outline-none focus:border-indigo-400 focus:bg-white transition-all" />
     </div>

     {/* Loại badge + nút gửi */}
     <div className="flex items-center gap-2 flex-wrap">
      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md"
       style={{ background: loaiCfg.bg, color: loaiCfg.color }}>
       {loaiCfg.label}
      </span>
      {muc_do === 'khan_cap' && (
       <span className="flex items-center gap-1 text-[11px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
        <AlertTriangle size={11} /> Khẩn cấp
       </span>
      )}
      <button onClick={handleSend} disabled={sending || !tieu_de.trim() || !noi_dung.trim()}
       className="ml-auto flex items-center gap-1.5 bg-indigo-600 text-white rounded-[7px] px-4 py-1.5
       text-xs font-medium hover:bg-indigo-700 transition-all duration-200
       disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_4px_12px_rgba(79,70,229,0.4)]
       hover:scale-105 active:scale-95">
       <Send size={12} /> {sending ? 'Đang gửi...' : 'Gửi'}
      </button>
     </div>
    </div>
   )}
  </Card>
 )
}

/* ─── Trang Dashboard nhân viên ─── */
export default function NhanVienDashboard() {
 const isMobile = useIsMobile()
 const { data, error } = useDashboard()

 return (
  <div className="admin-layout flex h-screen overflow-hidden text-gray-800 bg-[#f8f9fc] transition-colors duration-200" style={{ fontFamily: "'Inter', sans-serif" }}>
   <NhanVienSidebar />

   <main className="flex-1 flex flex-col overflow-hidden min-w-0">
    <AdminTopbar />
    <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4 md:py-[22px]">

     {/* Tiêu đề */}
     <div className="flex items-center gap-2 mb-4 md:mb-5 flex-wrap animate-slide-up">
      <h1 className="text-lg md:text-[22px] font-semibold text-gray-900 flex-1">Workspace</h1>
      <div className="hidden sm:flex items-center gap-1.5 bg-white border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs text-gray-500">
       <Calendar size={13} color="#9ca3af" />
       Biểu đồ: 30 ngày gần nhất
      </div>
      <Link to="/nhan-vien/bao-cao"
       className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-[7px] px-3 md:px-4 py-[7px] text-xs font-medium
       hover:from-indigo-700 hover:to-indigo-600 hover:shadow-[0_4px_14px_rgba(79,70,229,0.4)]
       hover:scale-105 active:scale-95 transition-all duration-200">
       <FileBarChart2 size={13} />
       <span className="hidden sm:inline">Báo cáo của tôi</span>
       <span className="sm:hidden">Báo cáo</span>
      </Link>
     </div>

     {error && <p className="mb-4 rounded-lg bg-red-50 text-red-600 text-xs px-3 py-2">{error}</p>}

     {/* Stats — 2 cột trên mobile, 4 cột trên desktop */}
     <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-3.5 mb-4 md:mb-[18px]">
      {statCards(data).map(s => <StatCard key={s.id} {...s} />)}
     </div>

     {/* Giữa — 1 cột trên mobile, 2 cột (tỉ lệ động) trên desktop */}
     <div className={`grid gap-3 md:gap-3.5 mb-3 md:mb-[18px] ${isMobile ? 'grid-cols-1' : ''}`}
      style={isMobile ? undefined : { gridTemplateColumns: '1fr 380px' }}>
      <DoanhThuChart data={data} color={ACCENT} />
      <div className="flex flex-col gap-3 md:gap-3.5">
       <NgayBanCard data={data} color={ACCENT} />
       <TyLeQuayLaiCard data={data} />
      </div>
     </div>

     {/* Dưới — 1 cột trên mobile, 2 cột trên desktop */}
     <div className={`grid gap-3 md:gap-3.5 ${isMobile ? 'grid-cols-1' : ''}`}
      style={isMobile ? undefined : { gridTemplateColumns: '1fr 380px' }}>
      <SPBanChayCard data={data} />
      <QuickReportCard />
     </div>

    </div>
   </main>
  </div>
 )
}
