import { useEffect, useRef, useState } from 'react'
import { Calendar, ChevronDown, Download, Loader2, GripVertical, RotateCcw, FileText, Printer } from 'lucide-react'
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
import AdminAIWidget from '../../components/admin/AdminAIWidget'
import {
  useIsMobile, useDashboard, statCards, StatCard, DoanhThuChart, NgayBanCard,
  TyLeQuayLaiCard, TrangThaiDonCard, SPBanChayCard,
} from '../../components/admin/dashboard/DashboardWidgets'
import { ROLES } from '../../config/roles'
import { TRANG_THAI_DON } from '../../constants/donHang'
import api from '../../services/api'

const ACCENT = ROLES.admin.colors['--accent']

/* ═══════════════════════════════════════════════════════════
   WIDGET DEFINITIONS
   cols: số cột chiếm trong grid 12 cột (desktop)
   mobileCols: số cột chiếm trên mobile (12 = full width, 6 = 2 per row)
═══════════════════════════════════════════════════════════ */
const WIDGET_DEFS = {
  stat_revenue:   { cols: 3, mobileCols: 6, label: 'Doanh Thu' },
  stat_orders:    { cols: 3, mobileCols: 6, label: 'Đơn Hàng' },
  stat_customers: { cols: 3, mobileCols: 6, label: 'Khách Hàng' },
  stat_aov:       { cols: 3, mobileCols: 6, label: 'Giá Trị Đơn TB' },
  revenue:        { cols: 8, mobileCols: 12, label: 'Doanh Thu 30 Ngày' },
  best_days:      { cols: 4, mobileCols: 12, label: 'Ngày Bán Nhiều Nhất' },
  order_status:   { cols: 8, mobileCols: 12, label: 'Đơn Hàng Theo Trạng Thái' },
  gauge:          { cols: 4, mobileCols: 12, label: 'Tỷ Lệ Khách Quay Lại' },
  top_products:   { cols: 12, mobileCols: 12, label: 'Sản Phẩm Bán Chạy' },
}
const DEFAULT_ORDER = Object.keys(WIDGET_DEFS)

/* ═══════════════════════════════════════════════════════════
   RENDER WIDGET BY ID
═══════════════════════════════════════════════════════════ */
function renderWidgetContent(id, data) {
  const stat = statCards(data).find(s => s.id === id)
  if (stat) return <StatCard {...stat} />
  switch (id) {
    case 'revenue':      return <DoanhThuChart data={data} color={ACCENT} />
    case 'best_days':    return <NgayBanCard data={data} color={ACCENT} />
    case 'order_status': return <TrangThaiDonCard data={data} />
    case 'gauge':        return <TyLeQuayLaiCard data={data} />
    case 'top_products': return <SPBanChayCard data={data} />
    default:             return null
  }
}

/* ═══════════════════════════════════════════════════════════
   SORTABLE WIDGET WRAPPER
═══════════════════════════════════════════════════════════ */
function SortableWidget({ id, isMobile, data }) {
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

      {renderWidgetContent(id, data)}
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
  const { data, error } = useDashboard()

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
      tt.data.forEach(d => rows.push([TRANG_THAI_DON[d._id]?.label ?? d._id, d.count]))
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
      <AdminSidebar />

      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        <AdminTopbar />
        <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4 md:py-[22px]">

          {/* Header */}
          <div className="flex items-center gap-2 mb-4 flex-wrap animate-slide-up">
            <h1 className="text-lg md:text-[22px] font-semibold text-gray-900 dark:text-gray-100 flex-1">Tổng Quan</h1>

            <div className="hidden sm:flex items-center gap-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-[7px] px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400">
              <Calendar size={13} color="#9ca3af" />
              Biểu đồ: 30 ngày gần nhất
            </div>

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
                className="flex items-center gap-1.5 bg-primary-600 text-white rounded-[7px] px-3 md:px-4 py-[7px] text-xs font-medium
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

          {error && <p className="mb-4 rounded-lg bg-red-50 text-red-600 text-xs px-3 py-2">{error}</p>}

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
                  <SortableWidget key={id} id={id} isMobile={isMobile} data={data} />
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
