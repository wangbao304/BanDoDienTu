import { useEffect, useState, useRef } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, ArcElement, Filler, Tooltip, Legend,
} from 'chart.js'
import { Bar, Doughnut, Line } from 'react-chartjs-2'
import {
  TrendingUp, TrendingDown, ShoppingCart, Users, DollarSign,
  BarChart2, RefreshCw, Download, Package, Calendar,
} from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopbar from '../../components/admin/AdminTopbar'
import api from '../../services/api'

ChartJS.register(
  CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, ArcElement, Filler, Tooltip, Legend
)

/* ─── helpers ─── */
const fmt = (n) =>
  n >= 1_000_000_000
    ? (n / 1_000_000_000).toFixed(1) + ' tỷ'
    : n >= 1_000_000
    ? (n / 1_000_000).toFixed(1) + ' tr'
    : n?.toLocaleString('vi-VN') ?? '0'

const fmtFull = (n) =>
  (n ?? 0).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })

function monthLabel(ym) {
  const [y, m] = ym.split('-')
  return `T${parseInt(m)}/${y.slice(2)}`
}

const TRANG_THAI_LABEL = {
  cho_xac_nhan: 'Chờ xác nhận',
  dang_giao:    'Đang giao',
  da_giao:      'Đã giao',
  huy:          'Đã hủy',
  cho_thanh_toan: 'Chờ TT',
}
const TRANG_THAI_COLOR = {
  cho_xac_nhan: '#f59e0b',
  dang_giao:    '#3b82f6',
  da_giao:      '#22c55e',
  huy:          '#ef4444',
  cho_thanh_toan: '#a855f7',
}

const PT_LABEL = {
  cod: 'Tiền mặt (COD)',
  momo: 'MoMo',
  banking: 'Chuyển khoản',
  card: 'Thẻ tín dụng',
}

/* ─── Skeleton ─── */
function Skeleton({ h = 'h-32', rounded = 'rounded-xl' }) {
  return <div className={`${h} ${rounded} bg-gray-100 dark:bg-gray-700 animate-pulse w-full`} />
}

/* ─── Stat Card ─── */
function StatCard({ label, value, sub, positive, iconBg, icon, loading }) {
  const [hov, setHov] = useState(false)
  if (loading) return <Skeleton h="h-28" />
  return (
    <div
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm
        transition-all duration-200 cursor-default hover:-translate-y-1 hover:shadow-md"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center transition-transform duration-200"
          style={{ background: iconBg, transform: hov ? 'scale(1.15) rotate(6deg)' : 'none' }}
        >
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1 tabular-nums">{value}</div>
      {sub && (
        <div className="flex items-center gap-1 text-[11px]">
          {positive !== undefined && (
            positive
              ? <TrendingUp size={11} className="text-green-500" />
              : <TrendingDown size={11} className="text-red-500" />
          )}
          <span className={positive === true ? 'text-green-600 font-medium' : positive === false ? 'text-red-600 font-medium' : 'text-gray-400'}>
            {sub}
          </span>
        </div>
      )}
    </div>
  )
}

/* ─── Card wrapper ─── */
function Card({ title, children, extra, loading }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm h-full">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">{title}</span>
        {extra}
      </div>
      {loading ? <Skeleton h="h-48" rounded="rounded-lg" /> : children}
    </div>
  )
}

/* ─── Revenue Bar Chart ─── */
function RevenueChart({ data, loading }) {
  const [range, setRange] = useState(6)

  const sliced = data.slice(-range)
  const labels  = sliced.map(d => monthLabel(d._id))
  const values  = sliced.map(d => d.doanh_thu)
  const orders  = sliced.map(d => d.so_don)

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Doanh thu',
        data: values,
        backgroundColor: (ctx) => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 260)
          g.addColorStop(0, 'rgba(37,99,235,0.85)')
          g.addColorStop(1, 'rgba(37,99,235,0.35)')
          return g
        },
        borderRadius: 6,
        borderSkipped: false,
        yAxisID: 'y',
        order: 2,
      },
      {
        type: 'line',
        label: 'Đơn hàng',
        data: orders,
        borderColor: '#f59e0b',
        backgroundColor: 'transparent',
        pointBackgroundColor: '#f59e0b',
        pointRadius: 4,
        borderWidth: 2,
        tension: 0.4,
        yAxisID: 'y2',
        order: 1,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: { boxWidth: 10, font: { size: 11 }, color: '#6b7280', padding: 16 },
      },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            ctx.datasetIndex === 0
              ? ' ' + fmtFull(ctx.raw)
              : ` ${ctx.raw} đơn`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 }, color: '#9ca3af' } },
      y: {
        position: 'left',
        grid: { color: '#f3f4f6' },
        ticks: { font: { size: 11 }, color: '#9ca3af', callback: v => fmt(v) },
      },
      y2: {
        position: 'right',
        grid: { display: false },
        ticks: { font: { size: 11 }, color: '#f59e0b' },
      },
    },
  }

  const total = values.reduce((s, v) => s + v, 0)

  return (
    <Card
      title="Doanh Thu Theo Tháng"
      loading={loading}
      extra={
        <div className="flex items-center gap-1.5">
          {[3, 6, 12].map(m => (
            <button
              key={m}
              onClick={() => setRange(m)}
              className={`px-2.5 py-[3px] rounded-md text-[11px] font-medium transition-colors ${
                range === m
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {m}T
            </button>
          ))}
        </div>
      }
    >
      <div className="mb-3">
        <span className="text-[22px] font-bold text-gray-900 dark:text-gray-100">{fmt(total)}</span>
        <span className="ml-2 text-xs text-gray-400">{range} tháng gần nhất</span>
      </div>
      <div style={{ height: 220 }}>
        <Bar data={chartData} options={options} />
      </div>
    </Card>
  )
}

/* ─── Donut: Trạng thái đơn hàng ─── */
function TrangThaiChart({ data, loading }) {
  const labels = data.map(d => TRANG_THAI_LABEL[d._id] ?? d._id)
  const values = data.map(d => d.count)
  const colors = data.map(d => TRANG_THAI_COLOR[d._id] ?? '#9ca3af')

  const chartData = {
    labels,
    datasets: [{
      data: values,
      backgroundColor: colors,
      borderWidth: 2,
      borderColor: '#ffffff',
      hoverOffset: 6,
    }],
  }
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: { boxWidth: 10, font: { size: 11 }, color: '#6b7280', padding: 12 },
      },
      tooltip: {
        callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.raw} đơn` },
      },
    },
  }
  const total = values.reduce((s, v) => s + v, 0)

  return (
    <Card title="Trạng Thái Đơn Hàng" loading={loading}>
      <div className="text-center mb-2">
        <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{total.toLocaleString()}</span>
        <span className="text-xs text-gray-400 ml-1.5">tổng đơn</span>
      </div>
      <div style={{ height: 200 }}>
        <Doughnut data={chartData} options={options} />
      </div>
    </Card>
  )
}

/* ─── Horizontal Bar: Doanh mục ─── */
function DanhMucChart({ data, loading }) {
  const labels = data.map(d => d.ten_danh_muc)
  const values = data.map(d => d.doanh_thu)
  const max    = Math.max(...values) || 1

  const chartData = {
    labels,
    datasets: [{
      label: 'Doanh thu',
      data: values,
      backgroundColor: [
        '#2563eb','#16a34a','#f59e0b','#ef4444',
        '#8b5cf6','#06b6d4','#ec4899','#f97316',
      ],
      borderRadius: 4,
      borderSkipped: false,
    }],
  }
  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx) => ' ' + fmtFull(ctx.raw) } },
    },
    scales: {
      x: { grid: { color: '#f3f4f6' }, ticks: { font: { size: 10 }, color: '#9ca3af', callback: v => fmt(v) } },
      y: { grid: { display: false }, ticks: { font: { size: 11 }, color: '#374151' } },
    },
  }

  return (
    <Card title="Doanh Thu Theo Danh Mục" loading={loading}>
      <div style={{ height: Math.max(data.length * 34 + 20, 180) }}>
        <Bar data={chartData} options={options} />
      </div>
    </Card>
  )
}

/* ─── Donut: Phương thức TT ─── */
function PhuongThucChart({ data, loading }) {
  const labels = data.map(d => PT_LABEL[d._id] ?? d._id)
  const values = data.map(d => d.tong_tien)
  const counts = data.map(d => d.count)
  const COLORS  = ['#2563eb','#f43f5e','#16a34a','#f59e0b','#8b5cf6']

  const chartData = {
    labels,
    datasets: [{
      data: values,
      backgroundColor: COLORS.slice(0, data.length),
      borderWidth: 2,
      borderColor: '#fff',
      hoverOffset: 6,
    }],
  }
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '62%',
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 }, color: '#6b7280', padding: 10 } },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${fmtFull(ctx.raw)} (${counts[ctx.dataIndex]} đơn)`,
        },
      },
    },
  }

  return (
    <Card title="Phương Thức Thanh Toán" loading={loading}>
      <div style={{ height: 180 }}>
        <Doughnut data={chartData} options={options} />
      </div>
      <div className="mt-3 space-y-1.5">
        {data.map((d, i) => {
          const total = data.reduce((s, x) => s + x.tong_tien, 0)
          const pct = total ? Math.round(d.tong_tien / total * 100) : 0
          return (
            <div key={d._id} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: COLORS[i] }} />
              <span className="text-xs text-gray-600 dark:text-gray-400 flex-1">{PT_LABEL[d._id] ?? d._id}</span>
              <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">{pct}%</span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

/* ─── Line: Khách hàng mới ─── */
function KhachHangMoiChart({ data, loading }) {
  const labels = data.map(d => monthLabel(d._id))
  const values = data.map(d => d.so_khach)
  const total  = values.reduce((s, v) => s + v, 0)

  const chartData = {
    labels,
    datasets: [{
      label: 'Khách mới',
      data: values,
      borderColor: '#2563eb',
      backgroundColor: (ctx) => {
        const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 120)
        g.addColorStop(0, 'rgba(37,99,235,0.18)')
        g.addColorStop(1, 'rgba(37,99,235,0)')
        return g
      },
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#2563eb',
      borderWidth: 2,
    }],
  }
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx) => ` ${ctx.raw} khách mới` } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 }, color: '#9ca3af' } },
      y: { grid: { color: '#f3f4f6' }, ticks: { font: { size: 11 }, color: '#9ca3af' } },
    },
  }

  return (
    <Card title="Khách Hàng Mới" loading={loading}>
      <div className="mb-2">
        <span className="text-xl font-bold text-gray-900 dark:text-gray-100">{total.toLocaleString()}</span>
        <span className="text-xs text-gray-400 ml-1.5">6 tháng gần nhất</span>
      </div>
      <div style={{ height: 150 }}>
        <Line data={chartData} options={options} />
      </div>
    </Card>
  )
}

/* ─── Top Products Table ─── */
function TopSanPhamTable({ data, loading }) {
  const [hov, setHov] = useState(null)
  return (
    <Card title="Sản Phẩm Bán Chạy Nhất" loading={loading}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {['#', 'Mã SP', 'Tên sản phẩm', 'Đã bán', 'Doanh thu'].map(h => (
                <th key={h} className="text-[10px] uppercase tracking-wider text-gray-400 font-medium pb-2.5 border-b border-gray-100 dark:border-gray-700 text-left px-2 first:pl-0">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((p, i) => (
              <tr
                key={p._id}
                className="cursor-default transition-colors duration-100"
                style={{ background: hov === i ? '#f8faff' : 'transparent' }}
                onMouseEnter={() => setHov(i)}
                onMouseLeave={() => setHov(null)}
              >
                <td className="px-2 first:pl-0 py-2.5 border-b border-gray-100 dark:border-gray-700">
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-bold ${
                    i === 0 ? 'bg-amber-100 text-amber-600' :
                    i === 1 ? 'bg-gray-100 text-gray-500' :
                    i === 2 ? 'bg-orange-100 text-orange-600' :
                    'bg-gray-50 text-gray-400'
                  }`}>{i + 1}</span>
                </td>
                <td className="px-2 py-2.5 border-b border-gray-100 dark:border-gray-700 text-[11px] text-gray-400 font-mono">{p.ma_san_pham}</td>
                <td className="px-2 py-2.5 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-xs text-gray-800 dark:text-gray-200 font-medium line-clamp-1 max-w-xs">{p.ten_san_pham}</span>
                </td>
                <td className="px-2 py-2.5 border-b border-gray-100 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400 tabular-nums">
                  {p.da_ban?.toLocaleString()} sp
                </td>
                <td className="px-2 py-2.5 border-b border-gray-100 dark:border-gray-700 text-xs font-semibold text-green-600 tabular-nums">
                  {fmtFull(p.doanh_thu)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

/* ─── Revenue Growth mini chart (sparkline) ─── */
function GrowthSparkline({ data }) {
  if (!data.length) return null
  const values = data.slice(-6).map(d => d.doanh_thu)
  const lastTwo = values.slice(-2)
  const growth  = lastTwo.length === 2 && lastTwo[0]
    ? ((lastTwo[1] - lastTwo[0]) / lastTwo[0] * 100).toFixed(1)
    : null

  const chartData = {
    labels: data.slice(-6).map(d => monthLabel(d._id)),
    datasets: [{
      data: values,
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37,99,235,0.08)',
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      borderWidth: 2,
    }],
  }
  const options = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: { x: { display: false }, y: { display: false } },
    elements: { line: { borderCapStyle: 'round' } },
  }

  return { chartData, options, growth }
}

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════════════════ */
export default function AdminPhanTich() {
  const [tongQuan, setTongQuan]       = useState(null)
  const [doanhThuThang, setDoanhThuThang] = useState([])
  const [trangThai, setTrangThai]     = useState([])
  const [danhMuc, setDanhMuc]         = useState([])
  const [phuongThuc, setPhuongThuc]   = useState([])
  const [khachMoi, setKhachMoi]       = useState([])
  const [topSP, setTopSP]             = useState([])
  const [loading, setLoading]         = useState(true)
  const [refreshing, setRefreshing]   = useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchAll = async (quiet = false) => {
    if (!quiet) setLoading(true)
    else setRefreshing(true)
    try {
      const [tq, dt, tt, dm, pt, km, sp] = await Promise.all([
        api.get('/thong-ke/tong-quan'),
        api.get('/thong-ke/doanh-thu-thang?months=12'),
        api.get('/thong-ke/don-hang-trang-thai'),
        api.get('/thong-ke/danh-muc'),
        api.get('/thong-ke/phuong-thuc-tt'),
        api.get('/thong-ke/khach-hang-moi?months=6'),
        api.get('/thong-ke/san-pham-ban-chay?limit=8'),
      ])
      setTongQuan(tq.data)
      setDoanhThuThang(dt.data)
      setTrangThai(tt.data)
      setDanhMuc(dm.data)
      setPhuongThuc(pt.data)
      setKhachMoi(km.data)
      setTopSP(sp.data)
      setLastUpdated(new Date())
    } catch (e) {
      console.error('Lỗi tải dữ liệu phân tích:', e)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchAll() }, [])

  // Tính tăng trưởng doanh thu tháng này vs tháng trước
  const growthInfo = (() => {
    if (doanhThuThang.length < 2) return null
    const last  = doanhThuThang.at(-1)?.doanh_thu ?? 0
    const prev  = doanhThuThang.at(-2)?.doanh_thu ?? 0
    if (!prev) return null
    const pct = ((last - prev) / prev * 100).toFixed(1)
    return { pct: Math.abs(pct), positive: parseFloat(pct) >= 0 }
  })()

  const spark = GrowthSparkline({ data: doanhThuThang })
  const doanhThuThisMonth = doanhThuThang.at(-1)?.doanh_thu ?? tongQuan?.revenue ?? 0

  const daGiaoCount = trangThai.find(t => t._id === 'da_giao')?.count ?? 0
  const totalOrders = trangThai.reduce((s, t) => s + t.count, 0)
  const conversionRate = totalOrders ? Math.round(daGiaoCount / totalOrders * 100) : 0

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden font-sans">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminTopbar title="Phân Tích" />

        <main className="flex-1 overflow-y-auto p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Phân Tích Kinh Doanh</h1>
              <p className="text-xs text-gray-400 mt-0.5">
                {lastUpdated
                  ? `Cập nhật lúc ${lastUpdated.toLocaleTimeString('vi-VN')}`
                  : 'Đang tải dữ liệu...'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchAll(true)}
                disabled={refreshing}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                Làm mới
              </button>
            </div>
          </div>

          {/* ── Row 1: Stat Cards ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <StatCard
              label="Doanh Thu Tháng Này"
              value={loading ? '...' : fmt(doanhThuThisMonth)}
              sub={growthInfo ? `${growthInfo.pct}% so tháng trước` : 'Chưa đủ dữ liệu'}
              positive={growthInfo?.positive}
              iconBg="linear-gradient(135deg,#1d4ed8,#3b82f6)"
              icon={<DollarSign size={16} color="white" />}
              loading={loading}
            />
            <StatCard
              label="Tổng Đơn Hàng"
              value={loading ? '...' : (tongQuan?.ordersCount ?? 0).toLocaleString()}
              sub={`${daGiaoCount} đơn đã giao`}
              iconBg="linear-gradient(135deg,#16a34a,#4ade80)"
              icon={<ShoppingCart size={16} color="white" />}
              loading={loading}
            />
            <StatCard
              label="Khách Hàng"
              value={loading ? '...' : (tongQuan?.usersCount ?? 0).toLocaleString()}
              sub={`${khachMoi.reduce((s,k)=>s+k.so_khach,0)} khách mới 6 tháng`}
              iconBg="linear-gradient(135deg,#7c3aed,#a78bfa)"
              icon={<Users size={16} color="white" />}
              loading={loading}
            />
            <StatCard
              label="Tỷ Lệ Hoàn Thành"
              value={loading ? '...' : `${conversionRate}%`}
              sub={`${daGiaoCount}/${totalOrders} đơn hoàn thành`}
              positive={conversionRate >= 60}
              iconBg="linear-gradient(135deg,#f59e0b,#fbbf24)"
              icon={<BarChart2 size={16} color="white" />}
              loading={loading}
            />
          </div>

          {/* ── Row 2: Doanh thu + Trạng thái đơn hàng ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-5">
            <div className="lg:col-span-8">
              <RevenueChart data={doanhThuThang} loading={loading} />
            </div>
            <div className="lg:col-span-4">
              <TrangThaiChart data={trangThai} loading={loading} />
            </div>
          </div>

          {/* ── Row 3: Danh mục + Phương thức TT ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
            <DanhMucChart data={danhMuc} loading={loading} />
            <PhuongThucChart data={phuongThuc} loading={loading} />
          </div>

          {/* ── Row 4: Khách hàng mới + KPI cards ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-5">
            <div className="lg:col-span-7">
              <KhachHangMoiChart data={khachMoi} loading={loading} />
            </div>
            <div className="lg:col-span-5">
              {loading ? (
                <Skeleton h="h-full min-h-[200px]" />
              ) : (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm h-full">
                  <span className="text-[13px] font-semibold text-gray-900 dark:text-gray-100 block mb-4">Tóm Tắt Hiệu Suất</span>
                  <div className="space-y-3">
                    {[
                      {
                        label: 'Giá trị đơn hàng TB',
                        value: tongQuan ? fmt(tongQuan.revenue / Math.max(tongQuan.ordersCount, 1)) : '0',
                        color: 'bg-blue-500',
                        pct: 72,
                      },
                      {
                        label: 'Tỷ lệ đơn hoàn thành',
                        value: `${conversionRate}%`,
                        color: 'bg-green-500',
                        pct: conversionRate,
                      },
                      {
                        label: 'Đơn hủy',
                        value: `${trangThai.find(t=>t._id==='huy')?.count ?? 0}`,
                        color: 'bg-red-400',
                        pct: totalOrders ? Math.round((trangThai.find(t=>t._id==='huy')?.count??0)/totalOrders*100) : 0,
                      },
                      {
                        label: 'Đang xử lý',
                        value: `${(trangThai.find(t=>t._id==='cho_xac_nhan')?.count??0) + (trangThai.find(t=>t._id==='dang_giao')?.count??0)}`,
                        color: 'bg-amber-400',
                        pct: totalOrders ? Math.round(((trangThai.find(t=>t._id==='cho_xac_nhan')?.count??0)+(trangThai.find(t=>t._id==='dang_giao')?.count??0))/totalOrders*100) : 0,
                      },
                    ].map(item => (
                      <div key={item.label}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-500 dark:text-gray-400">{item.label}</span>
                          <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">{item.value}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full transition-all duration-700 ${item.color}`}
                            style={{ width: `${Math.min(item.pct, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Sparkline doanh thu */}
                  {spark && (
                    <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] text-gray-400">Xu hướng doanh thu</span>
                        {spark.growth && (
                          <span className={`text-[11px] font-semibold ${parseFloat(spark.growth) >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                            {parseFloat(spark.growth) >= 0 ? '↑' : '↓'} {Math.abs(spark.growth)}%
                          </span>
                        )}
                      </div>
                      <div style={{ height: 44 }}>
                        <Line data={spark.chartData} options={spark.options} />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Row 5: Sản phẩm bán chạy ── */}
          <div className="mb-6">
            <TopSanPhamTable data={topSP} loading={loading} />
          </div>
        </main>
      </div>
    </div>
  )
}
