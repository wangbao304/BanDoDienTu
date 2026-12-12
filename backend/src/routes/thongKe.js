import express from 'express'
import { protect, requireStaffOrAdmin } from '../middleware/auth.js'
import {
  getTongQuan,
  getDoanhThu,
  getSanPhamBanChay,
  getKhachHang,
  getDonHangTrangThai,
  getDoanhThuThang,
  getDanhMuc,
  getPhuongThucTT,
  getKhachHangMoi,
  getDashboard,
} from '../controllers/thongKeController.js'

const router = express.Router()

router.use(protect, requireStaffOrAdmin)

router.get('/tong-quan', getTongQuan)
router.get('/dashboard', getDashboard)

router.get('/doanh-thu', getDoanhThu)
router.get('/san-pham-ban-chay', getSanPhamBanChay)
router.get('/khach-hang', getKhachHang)
router.get('/don-hang-trang-thai', getDonHangTrangThai)
router.get('/doanh-thu-thang', getDoanhThuThang)
router.get('/danh-muc', getDanhMuc)
router.get('/phuong-thuc-tt', getPhuongThucTT)
router.get('/khach-hang-moi', getKhachHangMoi)

export default router
