// Các thẻ (widget) của trang Tổng quan, dùng chung cho admin và nhân viên.
// Mọi số liệu lấy từ API GET /thong-ke/dashboard, không còn số gõ cứng.
import { useEffect, useRef, useState } from 'react'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js'
import { Line } from 'react-chartjs-2'
import { Package, Wallet, ShoppingCart, Users, Receipt } from 'lucide-react'
import api from '../../../services/api'
import { formatVND } from '../../../utils/format'
import { TRANG_THAI_DON } from '../../../constants/donHang'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)

// 10200000 → "10,2 tr", 1500000000 → "1,5 tỷ"
const rutGon = (n) =>
  n >= 1e9 ? `${(n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} tỷ`
  : n >= 1e6 ? `${(n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} tr`
  : n.toLocaleString('vi-VN')

/* ─── Hooks ─── */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return isMobile
}

export function useDashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api.get('/thong-ke/dashboard')
      .then(res => setData(res.data))
      .catch(err => setError(err?.response?.data?.message || 'Không tải được số liệu tổng quan.'))
  }, [])
  return { data, error }
}

/* ─── Khung thẻ ─── */
export function Card({ children, className = '' }) {
  return (
    <div className={`admin-card bg-white rounded-[10px] border border-gray-200 p-[18px] shadow-sm h-full
      transition-all duration-300 hover:-translate-y-[2px] hover:shadow-md ${className}`}>
      {children}
    </div>
  )
}

export function CardHead({ title, extra }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <span className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">{title}</span>
      {extra}
    </div>
  )
}

const Loading = () => <div className="h-24 rounded-lg bg-gray-100 dark:bg-gray-700/50 animate-pulse" />

/* ─── Thẻ số liệu ─── */
export function StatCard({ label, value, sub, icon: Icon, color, bg }) {
  return (
    <div className="admin-card bg-white dark:bg-gray-800 rounded-[10px] border border-gray-200 dark:border-gray-700 p-4 shadow-sm h-full
      transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: bg }}>
          <Icon size={15} color={color} />
        </div>
      </div>
      <div className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-1 tabular-nums">{value ?? '…'}</div>
      <div className="text-[11px] text-gray-400 dark:text-gray-500">{sub}</div>
    </div>
  )
}

/* ─── Doanh thu theo ngày ─── */
export function DoanhThuChart({ data, color }) {
  const days = data?.doanhThuNgay || []
  const tong = days.reduce((s, d) => s + d.doanh_thu, 0)
  const chart = {
    labels: days.map(d => { const [, m, dd] = d.ngay.split('-'); return `${+dd}/${+m}` }),
    datasets: [{
      data: days.map(d => d.doanh_thu),
      borderColor: color,
      backgroundColor: color + '22',
      fill: true, tension: 0.35, pointRadius: 0, borderWidth: 2,
    }],
  }
  const options = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false, callbacks: { label: c => formatVND(c.parsed.y) } } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#9ca3af', maxTicksLimit: 8 } },
      y: { beginAtZero: true, grid: { color: '#f3f4f6' }, ticks: { font: { size: 10 }, color: '#9ca3af', callback: rutGon } },
    },
  }
  return (
    <Card>
      <CardHead title={`Doanh Thu ${data?.soNgay || 30} Ngày Qua`} />
      {!data ? <Loading /> : (
        <>
          <div className="text-[28px] font-semibold text-gray-900 dark:text-gray-100 mb-3">{rutGon(tong)} ₫</div>
          <div style={{ height: 110 }}><Line data={chart} options={options} /></div>
        </>
      )}
    </Card>
  )
}

/* ─── Số đơn theo thứ trong tuần ─── */
const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

export function NgayBanCard({ data, color }) {
  const soDon = data?.soDonTheoThu || []
  const max = Math.max(1, ...soDon)
  const iMax = soDon.indexOf(Math.max(...soDon))
  return (
    <Card>
      <CardHead title="Ngày Bán Nhiều Nhất" />
      {!data ? <Loading /> : (
        <>
          <div className="text-lg font-semibold text-gray-900 dark:text-gray-100 text-center mb-1.5">
            {soDon[iMax] ? `${THU[iMax]} · ${soDon[iMax]} đơn` : 'Chưa có đơn'}
          </div>
          <div className="flex items-end gap-2" style={{ height: 90 }}>
            {soDon.map((n, i) => (
              <div key={THU[i]} className="flex-1 flex flex-col items-center gap-1" title={`${n} đơn`}>
                <div className="w-full rounded-t-[4px]"
                  style={{ height: Math.max(4, Math.round((n / max) * 72)), background: i === iMax && n ? color : '#e4e9ff' }} />
                <span className="text-[10px] text-gray-400 dark:text-gray-500">{THU[i]}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  )
}

/* ─── Tỷ lệ khách quay lại (mua từ 2 đơn) ─── */
export function TyLeQuayLaiCard({ data }) {
  const canvasRef = useRef(null)
  const pct = data?.khachDaMua ? data.khachQuayLai / data.khachDaMua : 0

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const cx = 100, cy = 105, r = 78
    ctx.clearRect(0, 0, 200, 110)
    ctx.lineCap = 'round'; ctx.lineWidth = 16
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI); ctx.strokeStyle = '#f0f2f7'; ctx.stroke()
    if (pct > 0) {
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI + pct * Math.PI); ctx.strokeStyle = '#22c55e'; ctx.stroke()
    }
  }, [pct, data])

  return (
    <Card>
      <CardHead title="Tỷ Lệ Khách Quay Lại" />
      {!data ? <Loading /> : (
        <div className="flex flex-col items-center pb-2">
          <div className="relative" style={{ width: 200, height: 110 }}>
            <canvas ref={canvasRef} width={200} height={110} />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
              <div className="text-[28px] font-semibold text-gray-900 dark:text-gray-100">{Math.round(pct * 100)}%</div>
            </div>
          </div>
          <div className="text-[11px] text-gray-400 dark:text-gray-500 mt-2 text-center">
            {data.khachQuayLai}/{data.khachDaMua} khách đã mua từ 2 đơn trở lên
          </div>
        </div>
      )}
    </Card>
  )
}

/* ─── Đơn hàng theo trạng thái ─── */
export function TrangThaiDonCard({ data }) {
  const items = data?.trangThaiDon || []
  const tong = items.reduce((s, d) => s + d.count, 0) || 1
  return (
    <Card>
      <CardHead title="Đơn Hàng Theo Trạng Thái" />
      {!data ? <Loading /> : (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {Object.entries(TRANG_THAI_DON).map(([key, cfg]) => {
            const n = items.find(d => d._id === key)?.count || 0
            return (
              <div key={key} className="rounded-lg p-2.5" style={{ background: cfg.bg }}>
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="w-[9px] h-[9px] rounded-sm" style={{ background: cfg.dot }} />
                  <span className="text-[11px] text-gray-500">{cfg.label}</span>
                </div>
                <div className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1.5">{n}</div>
                <div className="h-1 bg-white/70 rounded-full overflow-hidden">
                  <div className="h-1 rounded-full" style={{ width: `${(n / tong) * 100}%`, background: cfg.dot }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}

/* ─── Sản phẩm bán chạy ─── */
const TD = 'px-2 py-[11px] border-b border-gray-100 dark:border-gray-700/60 text-xs whitespace-nowrap'

export function SPBanChayCard({ data }) {
  const items = data?.sanPhamBanChay || []
  return (
    <Card>
      <CardHead title="Sản Phẩm Bán Chạy" />
      {!data ? <Loading /> : !items.length ? (
        <p className="text-xs text-gray-400 py-6 text-center">Chưa có đơn hàng nào.</p>
      ) : (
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
              {items.map(p => (
                <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                  <td className={`${TD} text-[11px] text-gray-400`}>{p.ma_san_pham}</td>
                  <td className={TD}>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-[6px] bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {p.hinh_anh ? <img src={p.hinh_anh} alt="" className="w-full h-full object-cover" /> : <Package size={14} className="text-gray-400" />}
                      </div>
                      <span className="text-gray-800 dark:text-gray-200 max-w-[220px] truncate font-medium">{p.ten_san_pham}</span>
                    </div>
                  </td>
                  <td className={`${TD} text-gray-600 dark:text-gray-400`}>{p.da_ban}</td>
                  <td className={`${TD} font-semibold text-gray-800 dark:text-gray-200`}>{formatVND(p.doanh_thu)}</td>
                  <td className={`${TD} text-gray-700`}>
                    {p.diem_danh_gia ? <><span className="text-amber-400">★</span> {p.diem_danh_gia.toFixed(1)}</> : <span className="text-gray-400">Chưa có</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

/* ─── 4 thẻ số liệu đầu trang ─── */
export function statCards(data) {
  const aov = data?.ordersCount ? Math.round(data.revenue / data.ordersCount) : 0
  return [
    { id: 'stat_revenue', icon: Wallet, label: 'Doanh thu', value: data && `${rutGon(data.revenue)} ₫`, sub: 'Tổng các đơn không bị hủy', color: '#2563eb', bg: '#eff4ff' },
    { id: 'stat_orders', icon: ShoppingCart, label: 'Đơn hàng', value: data?.ordersCount.toLocaleString('vi-VN'), sub: 'Không tính đơn đã hủy', color: '#9333ea', bg: '#fdf4ff' },
    { id: 'stat_customers', icon: Users, label: 'Khách hàng', value: data?.usersCount.toLocaleString('vi-VN'), sub: 'Tài khoản khách đã đăng ký', color: '#16a34a', bg: '#f0fdf4' },
    { id: 'stat_aov', icon: Receipt, label: 'Giá trị đơn TB', value: data && `${rutGon(aov)} ₫`, sub: 'Doanh thu / số đơn', color: '#ca8a04', bg: '#fef9c3' },
  ]
}
