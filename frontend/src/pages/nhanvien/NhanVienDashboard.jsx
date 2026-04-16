import { useEffect, useRef, useState } from 'react'
import {
 Chart as ChartJS,
 CategoryScale, LinearScale, PointElement,
 LineElement, Filler, Tooltip
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import {
 Eye, Users, MousePointer, ShoppingCart,
 Calendar, TrendingUp, TrendingDown,
 FileBarChart2, Send, AlertTriangle, ChevronRight
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import NhanVienSidebar from '../../components/admin/NhanVienSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)

/* ─── Hook: theo dõi breakpoint mobile ─── */
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return isMobile
}

/* ─── Stat Card ─── */
function StatCard({ label, displayValue, change, positive, iconBg, iconColor, icon, detail, delay = 0 }) {
 const [hovered, setHovered] = useState(false)
 return (
  <div
   className="admin-card bg-white rounded-[10px] border border-gray-200 p-4 shadow-sm cursor-pointer select-none
   animate-slide-up transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg"
   style={{
    animationDelay: `${delay}ms`,
    boxShadow: hovered ? `0 8px 24px ${iconColor}22, 0 1px 3px rgba(0,0,0,0.06)` : undefined,
   }}
   onMouseEnter={() => setHovered(true)}
   onMouseLeave={() => setHovered(false)}
  >
   <div className="flex justify-between items-start mb-3">
    <span className="text-xs text-gray-500">{label}</span>
    <div
     className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform duration-300"
     style={{
      background: iconBg,
      transform: hovered ? 'scale(1.15) rotate(6deg)' : 'scale(1)',
     }}
    >
     {icon}
    </div>
   </div>
   <div className="text-xl md:text-2xl font-semibold text-gray-900 mb-1 tabular-nums animate-count-up"
    style={{ animationDelay: `${delay + 100}ms` }}>
    {displayValue}
   </div>
   <div className="text-[11px] text-gray-400 flex items-center gap-1">
    {positive
     ? <TrendingUp size={11} className="text-green-500 flex-shrink-0" />
     : <TrendingDown size={11} className="text-red-500 flex-shrink-0" />}
    <span className={positive ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
     {positive ? '↑' : '↓'} {change}
    </span>
    <span className="hidden sm:inline">{detail}</span>
   </div>
  </div>
 )
}

function Card({ children, className = '', delay = 0, style = {} }) {
 return (
  <div
   className={`bg-white rounded-[10px] border border-gray-200 p-[18px] shadow-sm
   animate-slide-up transition-all duration-300 hover:-translate-y-[2px] hover:shadow-md ${className}`}
   style={{ animationDelay: `${delay}ms`, ...style }}
  >
   {children}
  </div>
 )
}

function CardHead({ title, extra }) {
 return (
  <div className="flex items-center justify-between mb-4">
   <span className="text-[13px] font-semibold text-gray-900">{title}</span>
   {extra ?? <span className="text-gray-300 text-lg tracking-widest cursor-pointer hover:text-gray-500 transition-colors select-none">···</span>}
  </div>
 )
}

/* ─── Biểu đồ Doanh thu ─── */
function DoanhThuChart({ delay }) {
 const data = {
  labels: ['1/1','5/1','8/1','12/1','15/1','19/1','22/1','26/1','29/1'],
  datasets: [
   {
    data: [28000,31000,30000,36000,34000,40000,43000,45000,52000],
    borderColor: '#4f46e5',
    backgroundColor: (ctx) => {
     const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 110)
     g.addColorStop(0, 'rgba(79,70,229,0.15)')
     g.addColorStop(1, 'rgba(79,70,229,0)')
     return g
    },
    fill: true, tension: 0.45, pointRadius: 0, borderWidth: 2,
   },
   {
    data: [24000,27000,26000,30000,29000,34000,36000,38000,42000],
    borderColor: '#c7d2fe', borderDash: [5,4],
    fill: false, tension: 0.45, pointRadius: 0, borderWidth: 1.5,
   },
  ],
 }
 const options = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
  scales: {
   x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#9ca3af' } },
   y: {
    grid: { color: '#f3f4f6' },
    ticks: { font: { size: 10 }, color: '#9ca3af', callback: v => (v/1000000).toFixed(0) + 'tr' },
   },
  },
 }
 return (
  <Card delay={delay}>
   <CardHead title="Doanh Thu Cửa Hàng" />
   <div className="mb-3">
    <span className="text-[28px] font-semibold text-gray-900">10,2 tỷ</span>
    <span className="inline-flex items-center gap-1 ml-2.5 bg-green-100 text-green-700 rounded-md px-[7px] py-[2px] text-[11px] font-semibold">
     ↑ 24.4%
    </span>
    <div className="text-[11px] text-gray-400 mt-0.5">so với kỳ trước</div>
   </div>
   <div style={{ height: 110 }}>
    <Line data={data} options={options} />
   </div>
  </Card>
 )
}

/* ─── Ngày hoạt động nhiều nhất ─── */
const NGAY_DATA = [
 { name: 'CN', val: 3200 },
 { name: 'T2', val: 8162, hi: true },
 { name: 'T3', val: 4100 },
 { name: 'T4', val: 5800 },
 { name: 'T5', val: 3900 },
 { name: 'T6', val: 4600 },
 { name: 'T7', val: 2800 },
]
const MAX_NGAY = Math.max(...NGAY_DATA.map(d => d.val))

function NgayHoatDongCard({ delay }) {
 return (
  <Card delay={delay}>
   <CardHead title="Ngày Bán Nhiều Nhất" />
   <div className="text-lg font-semibold text-gray-900 text-center mb-1.5">8.162 đơn</div>
   <div className="flex items-end gap-2" style={{ height: 90 }}>
    {NGAY_DATA.map((d, i) => {
     const h = Math.round((d.val / MAX_NGAY) * 72)
     return (
      <div key={d.name} className="flex-1 flex flex-col items-center gap-1 group cursor-pointer">
       {d.hi
        ? <span className="text-[11px] font-semibold text-gray-900">{d.val.toLocaleString('vi-VN')}</span>
        : <span style={{ height: 18 }} />}
       <div
        className="w-full rounded-t-[4px] transition-all duration-200 group-hover:opacity-80 animate-grow-up"
        style={{
         height: h,
         background: d.hi ? 'linear-gradient(to top,#4338ca,#6366f1)' : '#e0e7ff',
         animationDelay: `${delay + 200 + i * 60}ms`,
         boxShadow: d.hi ? '0 2px 8px rgba(79,70,229,0.35)' : undefined,
        }}
       />
       <span className={`text-[10px] ${d.hi ? 'text-indigo-600 font-medium' : 'text-gray-400 group-hover:text-gray-600'}`}>
        {d.name}
       </span>
      </div>
     )
    })}
   </div>
  </Card>
 )
}

/* ─── Gauge: Khách quay lại ─── */
function GaugeCard({ delay }) {
 const canvasRef = useRef(null)
 useEffect(() => {
  const canvas = canvasRef.current
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const cx = 100, cy = 105, r = 78, pct = 0.68
  let frame
  const draw = (progress) => {
   ctx.clearRect(0, 0, 200, 110)
   ctx.lineCap = 'round'; ctx.lineWidth = 16
   ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI)
   ctx.strokeStyle = '#f0f2f7'; ctx.stroke()
   if (progress > 0) {
    const g = ctx.createLinearGradient(cx - r, 0, cx + r, 0)
    g.addColorStop(0, '#4f46e5'); g.addColorStop(1, '#818cf8')
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI + progress * pct * Math.PI)
    ctx.strokeStyle = g; ctx.stroke()
   }
  }
  const start = performance.now()
  const t = setTimeout(() => {
   const tick = (now) => {
    const p = Math.min((now - start) / 1000, 1)
    draw(1 - Math.pow(1 - p, 3))
    if (p < 1) frame = requestAnimationFrame(tick)
   }
   frame = requestAnimationFrame(tick)
  }, delay + 200)
  return () => { clearTimeout(t); cancelAnimationFrame(frame) }
 }, [delay])

 return (
  <Card delay={delay}>
   <CardHead title="Tỷ Lệ Khách Quay Lại" />
   <div className="flex flex-col items-center pb-2">
    <div className="relative" style={{ width: 200, height: 110 }}>
     <canvas ref={canvasRef} width={200} height={110} />
     <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
      <div className="text-[28px] font-semibold text-gray-900 animate-count-up"
       style={{ animationDelay: `${delay + 600}ms` }}>68%</div>
      <div className="text-[11px] text-gray-400 mt-0.5">Mục tiêu: 80%</div>
     </div>
    </div>
    <div className="text-xs text-indigo-600 cursor-pointer mt-2.5 hover:underline">Xem chi tiết →</div>
   </div>
  </Card>
 )
}

/* ─── Sản phẩm bán chạy ─── */
const SP_BAN_CHAY = [
 { id: '#83009', emoji: '🎧', name: 'Tai nghe chống ồn Hybrid ANC', sold: '2.310', revenue: '124.839.000đ', revenueUp: true, rating: '5.0' },
 { id: '#83001', emoji: '⌚', name: 'Đồng hồ Casio G-Shock chống sốc', sold: '1.230', revenue: '92.662.000đ', revenueUp: false, rating: '4.8' },
 { id: '#83004', emoji: '📱', name: 'SAMSUNG Galaxy S25 Ultra 512GB', sold: '812', revenue: '74.048.000đ', revenueUp: false, rating: '4.7' },
 { id: '#83011', emoji: '🎵', name: 'Sony WH-1000XM5 Không dây', sold: '640', revenue: '58.240.000đ', revenueUp: true, rating: '4.9' },
]

function SPBanChayCard({ delay }) {
 const [hoveredRow, setHoveredRow] = useState(null)
 return (
  <Card delay={delay}>
   <CardHead title="Sản Phẩm Bán Chạy" />
   {/* overflow-x-auto: bảng cuộn ngang trên màn hình nhỏ */}
   <div className="overflow-x-auto -mx-[18px] px-[18px]">
    <table className="w-full border-collapse" style={{ minWidth: 420 }}>
     <thead>
      <tr>
       {['Mã', 'Tên sản phẩm', 'Đã bán', 'Doanh thu', 'Đánh giá'].map(h => (
        <th key={h} className="text-[10px] uppercase tracking-[0.5px] text-gray-400 font-medium pb-2.5 border-b border-gray-100 text-left px-2">
         {h}
        </th>
       ))}
      </tr>
     </thead>
     <tbody>
      {SP_BAN_CHAY.map((p, i) => (
       <tr
        key={p.id}
        className="cursor-pointer transition-all duration-150 animate-slide-in-right"
        style={{ background: hoveredRow === i ? '#f5f3ff' : 'transparent', animationDelay: `${delay + 100 + i * 80}ms` }}
        onMouseEnter={() => setHoveredRow(i)}
        onMouseLeave={() => setHoveredRow(null)}
       >
        <td className="px-2 py-[11px] border-b border-gray-100 text-[11px] text-gray-400 whitespace-nowrap">{p.id}</td>
        <td className="px-2 py-[11px] border-b border-gray-100">
         <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-[6px] bg-gray-100 flex items-center justify-center text-base flex-shrink-0 transition-transform duration-200"
           style={{ transform: hoveredRow === i ? 'scale(1.2) rotate(-4deg)' : 'scale(1)' }}>
           {p.emoji}
          </div>
          <span className="text-xs text-gray-800 max-w-[130px] md:max-w-[160px] truncate font-medium">{p.name}</span>
         </div>
        </td>
        <td className="px-2 py-[11px] border-b border-gray-100 text-xs text-gray-600 whitespace-nowrap">{p.sold}</td>
        <td className={`px-2 py-[11px] border-b border-gray-100 text-xs font-semibold whitespace-nowrap ${p.revenueUp ? 'text-green-600' : 'text-red-500'}`}>
         <span className="flex items-center gap-1">
          {p.revenueUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {p.revenue}
         </span>
        </td>
        <td className="px-2 py-[11px] border-b border-gray-100 text-xs text-gray-700 whitespace-nowrap">
         <span className="text-amber-400">★</span> {p.rating}
        </td>
       </tr>
      ))}
     </tbody>
    </table>
   </div>
  </Card>
 )
}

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

function QuickReportCard({ delay }) {
 const { user } = useAuth()
 const navigate = useNavigate()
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
  <Card delay={delay}>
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
 const [sidebarOpen, setSidebarOpen] = useState(false)

 // Đóng sidebar khi chuyển sang desktop
 useEffect(() => {
  if (!isMobile) setSidebarOpen(false)
 }, [isMobile])

 return (
  <div className="admin-layout flex h-screen overflow-hidden text-gray-800 bg-[#f8f9fc] transition-colors duration-200" style={{ fontFamily: "'Inter', sans-serif" }}>
   <NhanVienSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

   <main className="flex-1 flex flex-col overflow-hidden min-w-0">
    <AdminTopbar onToggleSidebar={() => setSidebarOpen(v => !v)} />
    <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4 md:py-[22px]">

     {/* Tiêu đề */}
     <div className="flex items-center gap-2 mb-4 md:mb-5 flex-wrap animate-slide-up">
      <h1 className="text-lg md:text-[22px] font-semibold text-gray-900 flex-1">Workspace</h1>
      <div className="hidden sm:flex items-center gap-1.5 bg-white border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs text-gray-500">
       <Calendar size={13} color="#9ca3af" />
       01/01/2025 – 01/02/2025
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

     {/* Stats — 2 cột trên mobile, 4 cột trên desktop */}
     <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-3.5 mb-4 md:mb-[18px]">
      <StatCard label="Lượt xem" displayValue="16.431" change="15,5%" positive detail="so kỳ trước"
       iconBg="#eef2ff" iconColor="#4f46e5" icon={<Eye size={15} color="#4f46e5" />} delay={0} />
      <StatCard label="Khách truy cập" displayValue="6.225" change="8,4%" positive detail="so kỳ trước"
       iconBg="#f0fdf4" iconColor="#16a34a" icon={<Users size={15} color="#16a34a" />} delay={80} />
      <StatCard label="Lượt nhấp" displayValue="2.832" change="10,5%" positive={false} detail="so kỳ trước"
       iconBg="#fef9c3" iconColor="#ca8a04" icon={<MousePointer size={15} color="#ca8a04" />} delay={160} />
      <StatCard label="Đơn hàng" displayValue="1.224" change="4,4%" positive detail="so kỳ trước"
       iconBg="#fdf4ff" iconColor="#9333ea" icon={<ShoppingCart size={15} color="#9333ea" />} delay={240} />
     </div>

     {/* Giữa — 1 cột trên mobile, 2 cột (tỉ lệ động) trên desktop */}
     <div className={`grid gap-3 md:gap-3.5 mb-3 md:mb-[18px] ${isMobile ? 'grid-cols-1' : ''}`}
      style={isMobile ? undefined : { gridTemplateColumns: '1fr 380px' }}>
      <DoanhThuChart delay={150} />
      <div className="flex flex-col gap-3 md:gap-3.5">
       <NgayHoatDongCard delay={200} />
       <GaugeCard delay={300} />
      </div>
     </div>

     {/* Dưới — 1 cột trên mobile, 2 cột trên desktop */}
     <div className={`grid gap-3 md:gap-3.5 ${isMobile ? 'grid-cols-1' : ''}`}
      style={isMobile ? undefined : { gridTemplateColumns: '1fr 380px' }}>
      <SPBanChayCard delay={350} />
      <QuickReportCard delay={400} />
     </div>

    </div>
   </main>
  </div>
 )
}
