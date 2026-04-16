import { useEffect, useRef, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, Filler, Tooltip
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import {
  Eye, Users, MousePointer, ShoppingCart,
  Calendar, ChevronDown, Download,
  TrendingUp, TrendingDown, Send, Loader2, Bot, User, X, GripVertical,
  RotateCcw, Minimize2, BarChart2, FileText, Printer
} from 'lucide-react'
import {
  DndContext, closestCenter, PointerSensor, KeyboardSensor,
  useSensor, useSensors, DragOverlay,
} from '@dnd-kit/core'
import {
  SortableContext, useSortable, arrayMove, rectSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import api from '../../services/api'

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

/* ═══════════════════════════════════════════════════════════
   WIDGET DEFINITIONS
   cols: số cột chiếm trong grid 12 cột (desktop)
   mobileCols: số cột chiếm trên mobile (12 = full width, 6 = 2 per row)
═══════════════════════════════════════════════════════════ */
const WIDGET_DEFS = {
  stat_views:    { cols: 3, mobileCols: 6, label: 'Lượt Xem' },
  stat_users:    { cols: 3, mobileCols: 6, label: 'Khách Truy Cập' },
  stat_clicks:   { cols: 3, mobileCols: 6, label: 'Lượt Nhấp' },
  stat_orders:   { cols: 3, mobileCols: 6, label: 'Đơn Hàng' },
  revenue:       { cols: 8, mobileCols: 12, label: 'Doanh Thu' },
  best_days:     { cols: 4, mobileCols: 12, label: 'Ngày Bán Nhiều Nhất' },
  customers:     { cols: 8, mobileCols: 12, label: 'Khách Hàng' },
  gauge:         { cols: 4, mobileCols: 12, label: 'Tỷ Lệ Khách Quay Lại' },
  top_products:  { cols: 12, mobileCols: 12, label: 'Sản Phẩm Bán Chạy' },
}
const DEFAULT_ORDER = [
  'stat_views', 'stat_users', 'stat_clicks', 'stat_orders',
  'revenue', 'best_days',
  'customers', 'gauge',
  'top_products',
]

/* ═══════════════════════════════════════════════════════════
   WIDGET COMPONENTS
═══════════════════════════════════════════════════════════ */

/* ─── Stat Card ─── */
function StatCard({ label, displayValue, change, positive, iconBg, iconColor, icon }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      className="bg-white dark:bg-gray-800 rounded-[10px] border border-gray-200 dark:border-gray-700 p-4 shadow-sm h-full
        transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg"
      style={{ boxShadow: hovered ? `0 8px 24px ${iconColor}22, 0 1px 3px rgba(0,0,0,0.06)` : undefined }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform duration-300"
          style={{ background: iconBg, transform: hovered ? 'scale(1.15) rotate(6deg)' : undefined }}
        >
          {icon}
        </div>
      </div>
      <div className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-1 tabular-nums">{displayValue}</div>
      <div className="text-[11px] text-gray-400 dark:text-gray-500 flex items-center gap-1">
        {positive ? <TrendingUp size={11} className="text-green-500" /> : <TrendingDown size={11} className="text-red-500" />}
        <span className={positive ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
          {positive ? '↑' : '↓'} {change}
        </span>
        <span>so kỳ trước</span>
      </div>
    </div>
  )
}

/* ─── Card wrapper ─── */
function Card({ children, className = '' }) {
  return (
    <div className={`admin-card bg-white rounded-[10px] border border-gray-200 p-[18px] shadow-sm h-full
      transition-all duration-300 hover:-translate-y-[2px] hover:shadow-md ${className}`}>
      {children}
    </div>
  )
}
function CardHead({ title, extra }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <span className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">{title}</span>
      {extra ?? <span className="text-gray-300 text-lg tracking-widest select-none">···</span>}
    </div>
  )
}

/* ─── Doanh Thu Chart ─── */
function DoanhThuChart() {
  const data = {
    labels: ['1/1','5/1','8/1','12/1','15/1','19/1','22/1','26/1','29/1'],
    datasets: [
      {
        data: [28000,31000,30000,36000,34000,40000,43000,45000,52000],
        borderColor: '#2563eb',
        backgroundColor: (ctx) => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 110)
          g.addColorStop(0, 'rgba(37,99,235,0.15)')
          g.addColorStop(1, 'rgba(37,99,235,0)')
          return g
        },
        fill: true, tension: 0.45, pointRadius: 0, borderWidth: 2,
      },
      {
        data: [24000,27000,26000,30000,29000,34000,36000,38000,42000],
        borderColor: '#bfdbfe', borderDash: [5,4],
        fill: false, tension: 0.45, pointRadius: 0, borderWidth: 1.5,
      },
    ],
  }
  const options = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#9ca3af' } },
      y: { grid: { color: '#f3f4f6' }, ticks: { font: { size: 10 }, color: '#9ca3af', callback: v => (v/1000000).toFixed(0) + 'tr' } },
    },
  }
  return (
    <Card>
      <CardHead title="Tổng Doanh Thu" />
      <div className="mb-3">
        <span className="text-[28px] font-semibold text-gray-900 dark:text-gray-100">10,2 tỷ</span>
        <span className="inline-flex items-center gap-1 ml-2.5 bg-green-100 text-green-700 rounded-md px-[7px] py-[2px] text-[11px] font-semibold">↑ 24.4%</span>
        <div className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">so với kỳ trước</div>
      </div>
      <div style={{ height: 110 }}>
        <Line data={data} options={options} />
      </div>
    </Card>
  )
}

/* ─── Khách hàng ─── */
function KhachHangCard() {
  const items = [
    { label: 'Cá nhân', count: '2.884', pct: 62, color: '#2563eb', bg: '#eff4ff' },
    { label: 'Đại lý', count: '1.432', pct: 31, color: '#16a34a', bg: '#f0fdf4' },
    { label: 'Sỉ / B2B', count: '562', pct: 12, color: '#f59e0b', bg: '#fefce8' },
  ]
  return (
    <Card>
      <CardHead title="Khách Hàng" />
      <div className="grid grid-cols-3 gap-3">
        {items.map((item) => (
          <div key={item.label} className="rounded-lg p-2.5 transition-all duration-200 cursor-pointer hover:scale-[1.03]"
            style={{ background: item.bg }}>
            <div className="flex items-center gap-1.5 mb-1">
              <div className="w-[9px] h-[9px] rounded-sm" style={{ background: item.color }} />
              <span className="text-[11px] text-gray-500">{item.label}</span>
            </div>
            <div className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1.5">{item.count}</div>
            <div className="h-1 bg-white/70 rounded-full overflow-hidden">
              <div className="h-1 rounded-full" style={{ width: `${item.pct}%`, background: item.color }} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

/* ─── Ngày hoạt động ─── */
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

function NgayHoatDongCard() {
  return (
    <Card>
      <CardHead title="Ngày Bán Nhiều Nhất" />
      <div className="text-lg font-semibold text-gray-900 dark:text-gray-100 text-center mb-1.5">8.162 đơn</div>
      <div className="flex items-end gap-2" style={{ height: 90 }}>
        {NGAY_DATA.map((d) => {
          const h = Math.round((d.val / MAX_NGAY) * 72)
          return (
            <div key={d.name} className="flex-1 flex flex-col items-center gap-1 group cursor-pointer">
              {d.hi ? <span className="text-[11px] font-semibold text-gray-900 dark:text-gray-100">{d.val.toLocaleString('vi-VN')}</span> : <span style={{ height: 18 }} />}
              <div className="w-full rounded-t-[4px] transition-all duration-200 group-hover:opacity-80"
                style={{
                  height: h,
                  background: d.hi ? 'linear-gradient(to top, #1d4ed8, #3b82f6)' : '#e4e9ff',
                  boxShadow: d.hi ? '0 2px 8px rgba(37,99,235,0.35)' : undefined,
                }} />
              <span className={`text-[10px] ${d.hi ? 'text-blue-600 font-medium' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600'}`}>{d.name}</span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

/* ─── Gauge ─── */
function GaugeCard() {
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
        g.addColorStop(0, '#16a34a'); g.addColorStop(1, '#4ade80')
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
    }, 300)
    return () => { clearTimeout(t); cancelAnimationFrame(frame) }
  }, [])

  return (
    <Card>
      <CardHead title="Tỷ Lệ Khách Quay Lại" />
      <div className="flex flex-col items-center pb-2">
        <div className="relative" style={{ width: 200, height: 110 }}>
          <canvas ref={canvasRef} width={200} height={110} />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
            <div className="text-[28px] font-semibold text-gray-900 dark:text-gray-100">68%</div>
            <div className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">Mục tiêu: 80%</div>
          </div>
        </div>
        <div className="text-xs text-blue-600 cursor-pointer mt-2.5 hover:underline">Xem chi tiết →</div>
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

function SPBanChayCard() {
  const [hoveredRow, setHoveredRow] = useState(null)
  return (
    <Card>
      <CardHead title="Sản Phẩm Bán Chạy" />
      {/* overflow-x-auto: bảng cuộn ngang trên màn hình nhỏ */}
      <div className="overflow-x-auto -mx-[18px] px-[18px]">
        <table className="w-full border-collapse" style={{ minWidth: 420 }}>
          <thead>
            <tr>
              {['Mã', 'Tên sản phẩm', 'Đã bán', 'Doanh thu', 'Đánh giá'].map(h => (
                <th key={h} className="text-[10px] uppercase tracking-[0.5px] text-gray-400 dark:text-gray-500 font-medium pb-2.5 border-b border-gray-100 dark:border-gray-700/60 text-left px-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SP_BAN_CHAY.map((p, i) => (
              <tr key={p.id} className="cursor-pointer transition-all duration-150"
                style={{ background: hoveredRow === i ? '#f8faff' : 'transparent' }}
                onMouseEnter={() => setHoveredRow(i)} onMouseLeave={() => setHoveredRow(null)}>
                <td className="px-2 py-[11px] border-b border-gray-100 dark:border-gray-700/60 text-[11px] text-gray-400 dark:text-gray-500 whitespace-nowrap">{p.id}</td>
                <td className="px-2 py-[11px] border-b border-gray-100 dark:border-gray-700/60">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-[6px] bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-base flex-shrink-0 transition-transform duration-200"
                      style={{ transform: hoveredRow === i ? 'scale(1.2) rotate(-4deg)' : undefined }}>
                      {p.emoji}
                    </div>
                    <span className="text-xs text-gray-800 dark:text-gray-200 max-w-[140px] truncate font-medium">{p.name}</span>
                  </div>
                </td>
                <td className="px-2 py-[11px] border-b border-gray-100 dark:border-gray-700/60 text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">{p.sold}</td>
                <td className={`px-2 py-[11px] border-b border-gray-100 dark:border-gray-700/60 text-xs font-semibold whitespace-nowrap ${p.revenueUp ? 'text-green-600' : 'text-red-500'}`}>
                  <span className="flex items-center gap-1">
                    {p.revenueUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {p.revenue}
                  </span>
                </td>
                <td className="px-2 py-[11px] border-b border-gray-100 dark:border-gray-700/60 text-xs text-gray-700 whitespace-nowrap">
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

/* ═══════════════════════════════════════════════════════════
   FLOATING ADMIN AI WIDGET
═══════════════════════════════════════════════════════════ */
const CHIPS = ['Doanh thu tháng này?', 'Sản phẩm bán chạy?', 'Hàng sắp hết?', 'Nhận xét tổng quan?']
const WELCOME_AI = { role: 'bot', text: 'Xin chào Admin! Tôi là trợ lý AI phân tích kinh doanh của TechParts.\nHãy hỏi tôi bất cứ điều gì về doanh thu, đơn hàng, sản phẩm hay khách hàng.' }

export function AdminAIWidget() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState([WELCOME_AI])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open && !minimized) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open, minimized])

  useEffect(() => {
    if (open && !minimized) setTimeout(() => inputRef.current?.focus(), 100)
  }, [open, minimized])

  const getHistory = () =>
    messages.filter(m => m !== WELCOME_AI).map(m => ({ role: m.role === 'user' ? 'user' : 'model', text: m.text }))

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setInput('')
    setLoading(true)
    try {
      const { data } = await api.post('/admin-ai', { message: msg, history: getHistory() }, { skipAuthModal: true })
      setMessages(prev => [...prev, { role: 'bot', text: data.reply }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: `⚠️ ${err?.response?.data?.message || 'Lỗi kết nối. Thử lại sau.'}` }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat window */}
      {open && (
        <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700/60 flex flex-col overflow-hidden transition-all duration-300 ${
          minimized ? 'h-14 w-72' : 'h-[520px] md:h-[560px]'
        }`}
          /* Trên mobile: chiều rộng = màn hình - padding; desktop: cố định */
          style={{ width: minimized ? 288 : 'min(calc(100vw - 2rem), 384px)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-500 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <BarChart2 className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm leading-none">TechParts AI Analytics</p>
                <p className="text-white/70 text-xs mt-0.5">Phân tích kinh doanh</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setMinimized(v => !v)}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors text-white">
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => { setOpen(false); setMinimized(false) }}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 bg-gray-50 dark:bg-gray-800/50">
                {messages.map((m, idx) => (
                  <div key={idx} className={`flex flex-col gap-1 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`flex items-end gap-2 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      {m.role === 'bot' && (
                        <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                          <Bot className="w-3.5 h-3.5 text-white" />
                        </div>
                      )}
                      <div className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white rounded-br-sm'
                          : 'bg-white text-gray-800 dark:text-gray-200 shadow-sm border border-gray-100 dark:border-gray-700/60 rounded-bl-sm'
                      }`}>
                        {m.text}
                      </div>
                      {m.role === 'user' && (
                        <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                          <User className="w-3.5 h-3.5 text-gray-600" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex items-end gap-2">
                    <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                      <Bot className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm border border-gray-100 dark:border-gray-700/60">
                      <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Chips gợi ý */}
              {messages.length === 1 && (
                <div className="px-3 pt-2 pb-1 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700/60 flex flex-wrap gap-1.5">
                  {CHIPS.map(c => (
                    <span key={c} onClick={() => send(c)}
                      className="rounded-full px-2.5 py-1 text-[11px] font-medium border border-[#c7d7fb]
                        bg-[#eff4ff] text-blue-600 cursor-pointer transition-all duration-150
                        hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-105 active:scale-95">
                      {c}
                    </span>
                  ))}
                </div>
              )}

              {/* Input */}
              <div className="px-3 py-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/60 flex-shrink-0">
                <div className="flex items-end gap-2 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-2
                  focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-100 transition-all">
                  <textarea ref={inputRef} rows={1} value={input}
                    onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
                    placeholder="Hỏi về doanh thu, đơn hàng, sản phẩm..."
                    className="flex-1 bg-transparent text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600 resize-none focus:outline-none max-h-24"
                    style={{ minHeight: '22px' }} disabled={loading} />
                  <button onClick={() => send()} disabled={!input.trim() || loading}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 text-white
                      disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex-shrink-0">
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-1.5">Dữ liệu thực · Powered by Groq</p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Toggle button */}
      {!open && (
        <button onClick={() => { setOpen(true); setMinimized(false) }}
          className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-blue-600 to-blue-500 rounded-full shadow-lg hover:shadow-xl
            flex items-center justify-center transition-all duration-300 hover:scale-105 relative">
          <BarChart2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-green-400 border-2 border-white rounded-full" />
        </button>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   RENDER WIDGET BY ID
═══════════════════════════════════════════════════════════ */
function renderWidgetContent(id) {
  switch (id) {
    case 'stat_views':   return <StatCard label="Lượt xem"       displayValue="16.431" change="15,5%" positive iconBg="#eff4ff" iconColor="#2563eb" icon={<Eye size={15} color="#2563eb" />} />
    case 'stat_users':   return <StatCard label="Khách truy cập" displayValue="6.225"  change="8,4%"  positive iconBg="#f0fdf4" iconColor="#16a34a" icon={<Users size={15} color="#16a34a" />} />
    case 'stat_clicks':  return <StatCard label="Lượt nhấp"      displayValue="2.832"  change="10,5%" positive={false} iconBg="#fef9c3" iconColor="#ca8a04" icon={<MousePointer size={15} color="#ca8a04" />} />
    case 'stat_orders':  return <StatCard label="Đơn hàng"       displayValue="1.224"  change="4,4%"  positive iconBg="#fdf4ff" iconColor="#9333ea" icon={<ShoppingCart size={15} color="#9333ea" />} />
    case 'revenue':      return <DoanhThuChart />
    case 'best_days':    return <NgayHoatDongCard />
    case 'customers':    return <KhachHangCard />
    case 'gauge':        return <GaugeCard />
    case 'top_products': return <SPBanChayCard />
    default:             return null
  }
}

/* ═══════════════════════════════════════════════════════════
   SORTABLE WIDGET WRAPPER
═══════════════════════════════════════════════════════════ */
function SortableWidget({ id, isMobile }) {
  const def = WIDGET_DEFS[id]
  const cols = isMobile ? def.mobileCols : def.cols
  const {
    attributes, listeners,
    setNodeRef, setActivatorNodeRef,
    transform, transition,
    isDragging,
  } = useSortable({ id })

  return (
    <div
      ref={setNodeRef}
      style={{
        gridColumn: `span ${cols}`,
        transform: CSS.Transform.toString(transform),
        transition: transition || 'transform 220ms cubic-bezier(0.25,1,0.5,1)',
        opacity: isDragging ? 0.35 : 1,
        zIndex: isDragging ? 10 : 'auto',
        position: 'relative',
      }}
      className="group"
      {...attributes}
    >
      {/* Drag handle — chỉ hiện trên desktop khi hover */}
      <div
        ref={setActivatorNodeRef}
        {...listeners}
        className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-lg
          opacity-0 group-hover:opacity-100 hidden md:flex
          transition-all duration-150 cursor-grab active:cursor-grabbing
          bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:bg-gray-50 hover:shadow"
        title="Kéo để di chuyển widget"
      >
        <GripVertical size={13} className="text-gray-400" />
      </div>

      {renderWidgetContent(id)}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   DRAG OVERLAY (ghost theo cursor)
═══════════════════════════════════════════════════════════ */
function WidgetOverlay({ id }) {
  if (!id) return null
  const def = WIDGET_DEFS[id]
  return (
    <div className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border-2 border-blue-400
      text-xs font-semibold text-blue-700 pointer-events-none select-none"
      style={{ backdropFilter: 'blur(8px)' }}>
      <GripVertical size={14} className="text-blue-400" />
      {def?.label}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   ADMIN DASHBOARD — MAIN
═══════════════════════════════════════════════════════════ */
export default function AdminDashboard() {
  const isMobile = useIsMobile()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [widgetOrder, setWidgetOrder] = useState(() => {
    try {
      const saved = localStorage.getItem('dashboard_widget_order')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (DEFAULT_ORDER.every(id => parsed.includes(id)) && parsed.length === DEFAULT_ORDER.length)
          return parsed
      }
    } catch {}
    return DEFAULT_ORDER
  })

  const [activeId, setActiveId] = useState(null)
  const [exportLoading, setExportLoading] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const exportMenuRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target))
        setShowExportMenu(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Đóng sidebar khi chuyển sang desktop
  useEffect(() => {
    if (!isMobile) setSidebarOpen(false)
  }, [isMobile])

  const handleExportCSV = async () => {
    setExportLoading(true)
    setShowExportMenu(false)
    try {
      const [tq, dt, sp, tt] = await Promise.all([
        api.get('/thong-ke/tong-quan'),
        api.get('/thong-ke/doanh-thu-thang?months=12'),
        api.get('/thong-ke/san-pham-ban-chay?limit=10'),
        api.get('/thong-ke/don-hang-trang-thai'),
      ])

      const now = new Date().toLocaleDateString('vi-VN')
      const rows = []
      rows.push([`BÁO CÁO TỔNG QUAN - TechParts`])
      rows.push([`Xuất ngày: ${now}`])
      rows.push([])
      rows.push(['TỔNG QUAN'])
      rows.push(['Chỉ số', 'Giá trị'])
      rows.push(['Tổng đơn hàng (không hủy)', tq.data.ordersCount])
      rows.push(['Tổng khách hàng', tq.data.usersCount])
      rows.push(['Tổng doanh thu (VND)', tq.data.revenue])
      rows.push([])
      rows.push(['TRẠNG THÁI ĐƠN HÀNG'])
      rows.push(['Trạng thái', 'Số đơn'])
      const LABEL = { cho_xac_nhan: 'Chờ xác nhận', dang_giao: 'Đang giao', da_giao: 'Đã giao', huy: 'Đã hủy', cho_thanh_toan: 'Chờ thanh toán' }
      tt.data.forEach(d => rows.push([LABEL[d._id] ?? d._id, d.count]))
      rows.push([])
      rows.push(['DOANH THU THEO THÁNG'])
      rows.push(['Tháng', 'Doanh thu (VND)', 'Số đơn'])
      dt.data.forEach(d => {
        const [y, m] = d._id.split('-')
        rows.push([`T${parseInt(m)}/${y}`, d.doanh_thu, d.so_don])
      })
      rows.push([])
      rows.push(['SẢN PHẨM BÁN CHẠY'])
      rows.push(['Mã SP', 'Tên sản phẩm', 'Đã bán', 'Doanh thu (VND)'])
      sp.data.forEach(p => rows.push([p.ma_san_pham, p.ten_san_pham, p.da_ban, p.doanh_thu]))

      const csv = rows
        .map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
        .join('\n')
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `bao-cao-tong-quan-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error('Export error:', e)
    } finally {
      setExportLoading(false)
    }
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  useEffect(() => {
    localStorage.setItem('dashboard_widget_order', JSON.stringify(widgetOrder))
  }, [widgetOrder])

  const handleDragStart = ({ active }) => setActiveId(active.id)
  const handleDragEnd = ({ active, over }) => {
    setActiveId(null)
    if (!over || active.id === over.id) return
    setWidgetOrder(prev => {
      const oldIdx = prev.indexOf(active.id)
      const newIdx = prev.indexOf(over.id)
      return arrayMove(prev, oldIdx, newIdx)
    })
  }
  const handleDragCancel = () => setActiveId(null)
  const resetLayout = () => {
    setWidgetOrder(DEFAULT_ORDER)
    localStorage.removeItem('dashboard_widget_order')
  }

  return (
    <div className="admin-layout flex h-screen overflow-hidden text-gray-800 dark:text-gray-200 bg-[#f8f9fc] dark:bg-gray-950 transition-colors duration-200" style={{ fontFamily: "'Inter', sans-serif" }}>
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        <AdminTopbar onToggleSidebar={() => setSidebarOpen(v => !v)} />
        <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4 md:py-[22px]">

          {/* Header */}
          <div className="flex items-center gap-2 mb-4 flex-wrap animate-slide-up">
            <h1 className="text-lg md:text-[22px] font-semibold text-gray-900 dark:text-gray-100 flex-1">Tổng Quan</h1>

            {/* Date range — ẩn trên mobile nhỏ */}
            <div className="hidden sm:flex items-center gap-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-[7px] px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400">
              <Calendar size={13} color="#9ca3af" />
              01/01/2025 – 01/02/2025
            </div>

            <button className="hidden sm:flex items-center gap-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-[7px] px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400 hover:bg-gray-50 hover:border-gray-300 transition-all duration-150">
              30 ngày qua <ChevronDown size={12} />
            </button>

            {/* Reset layout — ẩn trên mobile */}
            <button
              onClick={resetLayout}
              className="hidden md:flex items-center gap-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-[7px] px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400 hover:bg-gray-50 hover:border-gray-300 transition-all duration-150"
              title="Khôi phục bố cục gốc"
            >
              <RotateCcw size={12} /> Reset layout
            </button>

            {/* Export */}
            <div className="relative" ref={exportMenuRef}>
              <button
                onClick={() => setShowExportMenu(v => !v)}
                disabled={exportLoading}
                className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-[7px] px-3 md:px-4 py-[7px] text-xs font-medium
                  hover:from-blue-700 hover:to-blue-600 hover:shadow-[0_4px_14px_rgba(37,99,235,0.4)]
                  hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-60"
              >
                {exportLoading ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
                <span className="hidden sm:inline">Xuất báo cáo</span>
                <ChevronDown size={11} />
              </button>
              {showExportMenu && (
                <div className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-gray-200 rounded-[8px] shadow-lg z-50 overflow-hidden">
                  <button
                    onClick={handleExportCSV}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors text-left"
                  >
                    <FileText size={13} /> Xuất file CSV
                  </button>
                  <button
                    onClick={() => { setShowExportMenu(false); window.print() }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors text-left"
                  >
                    <Printer size={13} /> In báo cáo
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Drag-and-drop hint — chỉ hiện trên desktop */}
          <p className="hidden md:flex text-[11px] text-gray-400 dark:text-gray-500 mb-4 items-center gap-1.5 select-none">
            <GripVertical size={11} className="text-gray-300" />
            Di chuột vào widget, kéo biểu tượng&nbsp;
            <GripVertical size={11} className="text-gray-400 inline" />
            &nbsp;để sắp xếp lại. Bố cục được lưu tự động.
          </p>

          {/* ─── Drag-and-Drop Grid ─── */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <SortableContext items={widgetOrder} strategy={rectSortingStrategy}>
              <div
                className="grid gap-3 md:gap-3.5"
                style={{ gridTemplateColumns: 'repeat(12, 1fr)' }}
              >
                {widgetOrder.map(id => (
                  <SortableWidget key={id} id={id} isMobile={isMobile} />
                ))}
              </div>
            </SortableContext>

            <DragOverlay dropAnimation={{ duration: 220, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' }}>
              <WidgetOverlay id={activeId} />
            </DragOverlay>
          </DndContext>

        </div>
      </main>
      <AdminAIWidget />
    </div>
  )
}
