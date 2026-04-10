import { Routes, Route, useLocation } from 'react-router-dom'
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
import NhanVienDanhGia from './pages/nhanvien/NhanVienDanhGia'
import ChatbotWidget from './components/ChatbotWidget'

const CUSTOMER_PATHS = ['/', '/san-pham', '/gio-hang', '/thanh-toan', '/khuyen-mai', '/tai-khoan', '/blog', '/dat-hang-thanh-cong']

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
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/san-pham" element={<Products />} />
        <Route path="/san-pham/:id" element={<ProductDetail />} />
        <Route path="/gio-hang" element={<Cart />} />
        <Route path="/thanh-toan" element={<Checkout />} />
        <Route path="/khuyen-mai" element={<KhuyenMai />} />
        <Route path="/tai-khoan" element={<TaiKhoan />} />
        <Route path="/dat-hang-thanh-cong" element={<DatHangThanhCong />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogDetail />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/san-pham" element={<AdminSanPham />} />
        <Route path="/admin/khach-hang" element={<AdminKhachHang />} />
        <Route path="/admin/don-hang" element={<AdminDonHang />} />
        <Route path="/admin/khuyen-mai" element={<AdminKhuyenMai />} />
        <Route path="/admin/noi-dung" element={<AdminNoiDung />} />
        <Route path="/admin/cua-hang" element={<AdminCuaHang />} />
        <Route path="/admin/bao-cao" element={<AdminBaoCao />} />
        <Route path="/admin/danh-gia" element={<AdminDanhGia />} />
        <Route path="/thanh-toan/ket-qua" element={<MomoKetQua />} />
        <Route path="/nhan-vien" element={<NhanVienDashboard />} />
        <Route path="/nhan-vien/don-hang" element={<NhanVienDonHang />} />
        <Route path="/nhan-vien/san-pham" element={<NhanVienSanPham />} />
        <Route path="/nhan-vien/bao-cao" element={<NhanVienBaoCao />} />
        <Route path="/nhan-vien/danh-gia" element={<NhanVienDanhGia />} />
      </Routes>
      <ChatbotGate />
    </>
  )
}
