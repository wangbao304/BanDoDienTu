import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Header from './components/Header'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import KhuyenMai from './pages/KhuyenMai'
import TaiKhoan from './pages/TaiKhoan'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminSanPham from './pages/admin/AdminSanPham'
import AdminKhachHang from './pages/admin/AdminKhachHang'
import AdminDonHang from './pages/admin/AdminDonHang'
import AdminKhuyenMai from './pages/admin/AdminKhuyenMai'
import AdminNoiDung from './pages/admin/AdminNoiDung'
import AdminCuaHang from './pages/admin/AdminCuaHang'
import AdminBaoCao from './pages/admin/AdminBaoCao'
import DatHangThanhCong from './pages/DatHangThanhCong'
import Blog from './pages/Blog'
import BlogDetail from './pages/BlogDetail'
import MomoKetQua from './pages/MomoKetQua'
import NhanVienDashboard from './pages/nhanvien/NhanVienDashboard'
import NhanVienBaoCao from './pages/nhanvien/NhanVienBaoCao'
import NhanVienDonHang from './pages/nhanvien/NhanVienDonHang'
import NhanVienSanPham from './pages/nhanvien/NhanVienSanPham'
import AdminDanhGia from './pages/admin/AdminDanhGia'
import AdminPhanTich from './pages/admin/AdminPhanTich'
import AdminCaiDat from './pages/admin/AdminCaiDat'
import NhanVienDanhGia from './pages/nhanvien/NhanVienDanhGia'
import ChatbotWidget from './components/ChatbotWidget'
import DatLaiMatKhau from './pages/DatLaiMatKhau'

/* ─── Chặn admin/nhân viên vào trang khách hàng ─── */
function CustomerRoute({ children }) {
  const { user } = useAuth()
  if (user?.vai_tro === 'admin') return <Navigate to="/admin" replace />
  if (user?.vai_tro === 'nhan_vien' || user?.vai_tro === 'staff') return <Navigate to="/nhan-vien" replace />
  return children
}

/* ─── Chặn người không đủ quyền vào trang admin/nhân viên ─── */
function ProtectedRoute({ roles, children }) {
  const { user } = useAuth()
  if (!user || !roles.includes(user.vai_tro)) {
    return <Navigate to="/" replace />
  }
  return children
}

const CUSTOMER_PATHS = ['/', '/san-pham', '/gio-hang', '/thanh-toan', '/khuyen-mai', '/tai-khoan', '/blog', '/dat-hang-thanh-cong']

function HeaderGate() {
  const { pathname } = useLocation()
  const hide = pathname.startsWith('/admin') || pathname.startsWith('/nhan-vien')
  return hide ? null : <Header />
}

function ChatbotGate() {
  const { pathname } = useLocation()
  const show = CUSTOMER_PATHS.some((p) =>
    p === '/' ? pathname === '/' : pathname.startsWith(p)
  )
  return show ? <ChatbotWidget /> : null
}

export default function App() {
  return (
    <>
      <HeaderGate />
      <Routes>
        <Route path="/" element={<CustomerRoute><Home /></CustomerRoute>} />
        <Route path="/san-pham" element={<CustomerRoute><Products /></CustomerRoute>} />
        <Route path="/san-pham/:id" element={<CustomerRoute><ProductDetail /></CustomerRoute>} />
        <Route path="/gio-hang" element={<CustomerRoute><Cart /></CustomerRoute>} />
        <Route path="/thanh-toan" element={<CustomerRoute><Checkout /></CustomerRoute>} />
        <Route path="/khuyen-mai" element={<CustomerRoute><KhuyenMai /></CustomerRoute>} />
        <Route path="/tai-khoan" element={<CustomerRoute><TaiKhoan /></CustomerRoute>} />
        <Route path="/dat-hang-thanh-cong" element={<CustomerRoute><DatHangThanhCong /></CustomerRoute>} />
        <Route path="/blog" element={<CustomerRoute><Blog /></CustomerRoute>} />
        <Route path="/blog/:id" element={<CustomerRoute><BlogDetail /></CustomerRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/san-pham" element={<ProtectedRoute roles={['admin']}><AdminSanPham /></ProtectedRoute>} />
        <Route path="/admin/khach-hang" element={<ProtectedRoute roles={['admin']}><AdminKhachHang /></ProtectedRoute>} />
        <Route path="/admin/don-hang" element={<ProtectedRoute roles={['admin']}><AdminDonHang /></ProtectedRoute>} />
        <Route path="/admin/khuyen-mai" element={<ProtectedRoute roles={['admin']}><AdminKhuyenMai /></ProtectedRoute>} />
        <Route path="/admin/noi-dung" element={<ProtectedRoute roles={['admin']}><AdminNoiDung /></ProtectedRoute>} />
        <Route path="/admin/cua-hang" element={<ProtectedRoute roles={['admin']}><AdminCuaHang /></ProtectedRoute>} />
        <Route path="/admin/bao-cao" element={<ProtectedRoute roles={['admin']}><AdminBaoCao /></ProtectedRoute>} />
        <Route path="/admin/danh-gia" element={<ProtectedRoute roles={['admin']}><AdminDanhGia /></ProtectedRoute>} />
        <Route path="/admin/phan-tich" element={<ProtectedRoute roles={['admin']}><AdminPhanTich /></ProtectedRoute>} />
        <Route path="/admin/cai-dat" element={<ProtectedRoute roles={['admin']}><AdminCaiDat /></ProtectedRoute>} />
        <Route path="/thanh-toan/ket-qua" element={<MomoKetQua />} />
        <Route path="/dat-lai-mat-khau" element={<DatLaiMatKhau />} />
        <Route path="/nhan-vien" element={<ProtectedRoute roles={['nhan_vien', 'staff']}><NhanVienDashboard /></ProtectedRoute>} />
        <Route path="/nhan-vien/don-hang" element={<ProtectedRoute roles={['nhan_vien', 'staff']}><NhanVienDonHang /></ProtectedRoute>} />
        <Route path="/nhan-vien/san-pham" element={<ProtectedRoute roles={['nhan_vien', 'staff']}><NhanVienSanPham /></ProtectedRoute>} />
        <Route path="/nhan-vien/bao-cao" element={<ProtectedRoute roles={['nhan_vien', 'staff']}><NhanVienBaoCao /></ProtectedRoute>} />
        <Route path="/nhan-vien/danh-gia" element={<ProtectedRoute roles={['nhan_vien', 'staff']}><NhanVienDanhGia /></ProtectedRoute>} />
      </Routes>
      <ChatbotGate />
    </>
  )
}
