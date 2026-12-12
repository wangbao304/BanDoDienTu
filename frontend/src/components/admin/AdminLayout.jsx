import AdminTopbar from './AdminTopbar'
import { ROLES } from '../../config/roles'

// Khung chung của mọi trang quản lý: sidebar theo vai trò + topbar + vùng nội dung cuộn được.
// overlay: modal/toast đặt ngoài vùng cuộn.
export default function AdminLayout({ role = 'admin', children, overlay }) {
  const { Sidebar, colors } = ROLES[role]
  return (
    <div className="admin-layout flex h-screen overflow-hidden text-gray-800 bg-[#f8f9fc] transition-colors duration-200"
      style={{ fontFamily: "'Inter', sans-serif", ...colors }}>
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        <AdminTopbar />
        <div className="flex-1 overflow-y-auto px-6 py-[22px]">{children}</div>
      </main>
      {overlay}
    </div>
  )
}
