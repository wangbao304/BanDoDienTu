import AdminSidebar from '../components/admin/AdminSidebar'
import NhanVienSidebar from '../components/admin/NhanVienSidebar'
import api, { adminAPI } from '../services/api'

// Cấu hình giao diện theo vai trò: trang quản lý dùng chung, chỉ khác sidebar, màu chủ đạo và quyền.
// Màu được truyền qua biến CSS (--accent...) nên class Tailwind dùng dạng bg-[color:var(--accent)].
export const ROLES = {
  admin: {
    name: 'Admin',
    Sidebar: AdminSidebar,
    api: adminAPI,
    canEdit: true, // thêm/sửa/xóa sản phẩm, xóa đánh giá...
    colors: {
      '--accent': '#2563eb', '--accent-50': '#eff6ff', '--accent-100': '#dbeafe', '--accent-200': '#bfdbfe',
      '--accent-300': '#93c5fd', '--accent-400': '#60a5fa', '--accent-500': '#3b82f6', '--accent-700': '#1d4ed8',
      '--accent-ring': 'rgba(37,99,235,0.08)', '--accent-row': '#f8faff', '--accent-pill': '#f97316',
    },
  },
  staff: {
    name: 'Nhân viên',
    Sidebar: NhanVienSidebar,
    api,
    canEdit: false,
    colors: {
      '--accent': '#4f46e5', '--accent-50': '#eef2ff', '--accent-100': '#e0e7ff', '--accent-200': '#c7d2fe',
      '--accent-300': '#a5b4fc', '--accent-400': '#818cf8', '--accent-500': '#6366f1', '--accent-700': '#4338ca',
      '--accent-ring': 'rgba(79,70,229,0.08)', '--accent-row': '#f5f3ff', '--accent-pill': '#4f46e5',
    },
  },
}
