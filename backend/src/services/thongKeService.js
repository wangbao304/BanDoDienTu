import DonHang from '../models/DonHang.js'
import NguoiDung from '../models/NguoiDung.js'

const KHONG_HUY = { trang_thai: { $ne: 'huy' } }
const TZ = 'Asia/Ho_Chi_Minh'
const NGAY_MS = 24 * 60 * 60 * 1000
const ngayVN = (d) => d.toLocaleDateString('en-CA', { timeZone: TZ }) // "YYYY-MM-DD"

export async function getTongQuan() {
  const ordersCount = await DonHang.countDocuments(KHONG_HUY)
  const usersCount = await NguoiDung.countDocuments({ vai_tro: 'customer' })

  const revenueAgg = await DonHang.aggregate([
    { $match: KHONG_HUY },
    { $group: { _id: null, total: { $sum: '$tien_thanh_toan' } } },
  ])
  const revenue = revenueAgg.length ? revenueAgg[0].total : 0

  return { ordersCount, usersCount, revenue }
}

export async function getDoanhThu(days = 12) {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  return DonHang.aggregate([
    {
      $match: {
        trang_thai: { $ne: 'huy' },
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } },
        doanh_thu: { $sum: '$tien_thanh_toan' },
        so_don: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ])
}

export async function getSanPhamBanChay(limit = 5) {
  return DonHang.aggregate([
    { $match: KHONG_HUY },
    { $unwind: '$chi_tiet' },
    {
      $group: {
        _id: '$chi_tiet.san_pham_id',
        da_ban: { $sum: '$chi_tiet.so_luong' },
        doanh_thu: { $sum: { $multiply: ['$chi_tiet.so_luong', '$chi_tiet.don_gia'] } },
      },
    },
    { $sort: { da_ban: -1, doanh_thu: -1 } },
    {
      $lookup: {
        from: 'sanphams',
        localField: '_id',
        foreignField: '_id',
        as: 'san_pham_info',
      },
    },
    { $unwind: '$san_pham_info' },
    { $match: { 'san_pham_info.trang_thai': true } },
    { $sort: { da_ban: -1, doanh_thu: -1 } },
    { $limit: limit },
    // Điểm đánh giá trung bình thật (null nếu chưa có đánh giá)
    {
      $lookup: {
        from: 'danhgias',
        let: { sp: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$san_pham_id', '$$sp'] }, da_duyet: true } },
          { $group: { _id: null, tb: { $avg: '$diem_danh_gia' } } },
        ],
        as: 'dg',
      },
    },
    {
      $project: {
        diem_danh_gia: { $first: '$dg.tb' },
        ma_san_pham: '$san_pham_info.ma_san_pham',
        ten_san_pham: '$san_pham_info.ten_san_pham',
        da_ban: 1,
        doanh_thu: 1,
        hinh_anh: '$san_pham_info.hinh_anh',
      },
    },
  ])
}

export async function getKhachHang() {
  return NguoiDung.aggregate([
    { $group: { _id: '$vai_tro', count: { $sum: 1 } } },
  ])
}

export async function getDonHangTrangThai() {
  return DonHang.aggregate([
    { $group: { _id: '$trang_thai', count: { $sum: 1 } } },
  ])
}

export async function getDoanhThuThang(months = 12) {
  const startDate = new Date()
  startDate.setMonth(startDate.getMonth() - months + 1)
  startDate.setDate(1)
  startDate.setHours(0, 0, 0, 0)

  return DonHang.aggregate([
    { $match: { trang_thai: { $ne: 'huy' }, createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: TZ } },
        doanh_thu: { $sum: '$tien_thanh_toan' },
        so_don: { $sum: 1 },
        gia_tri_tb: { $avg: '$tien_thanh_toan' },
      },
    },
    { $sort: { _id: 1 } },
  ])
}

export async function getDanhMuc() {
  return DonHang.aggregate([
    { $match: KHONG_HUY },
    { $unwind: '$chi_tiet' },
    {
      $lookup: {
        from: 'sanphams',
        localField: 'chi_tiet.san_pham_id',
        foreignField: '_id',
        as: 'sp',
      },
    },
    { $unwind: '$sp' },
    {
      $lookup: {
        from: 'danhmucs',
        localField: 'sp.danh_muc_id',
        foreignField: '_id',
        as: 'dm',
      },
    },
    { $unwind: '$dm' },
    {
      $group: {
        _id: '$dm._id',
        ten_danh_muc: { $first: '$dm.ten_danh_muc' },
        doanh_thu: { $sum: { $multiply: ['$chi_tiet.so_luong', '$chi_tiet.don_gia'] } },
        so_luong_ban: { $sum: '$chi_tiet.so_luong' },
      },
    },
    { $sort: { doanh_thu: -1 } },
    { $limit: 8 },
  ])
}

export async function getPhuongThucTT() {
  return DonHang.aggregate([
    { $match: KHONG_HUY },
    {
      $group: {
        _id: '$phuong_thuc_tt',
        count: { $sum: 1 },
        tong_tien: { $sum: '$tien_thanh_toan' },
      },
    },
    { $sort: { tong_tien: -1 } },
  ])
}

export async function getKhachHangMoi(months = 6) {
  const startDate = new Date()
  startDate.setMonth(startDate.getMonth() - months + 1)
  startDate.setDate(1)
  startDate.setHours(0, 0, 0, 0)

  return NguoiDung.aggregate([
    { $match: { vai_tro: 'customer', createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: TZ } },
        so_khach: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ])
}

// Số liệu cho trang Tổng quan (admin và nhân viên) trong 1 request
export async function getDashboard(days = 30) {
  // 0h (giờ Việt Nam) của ngày đầu kỳ
  const homNay = ngayVN(new Date())
  const tu = new Date(new Date(`${homNay}T00:00:00+07:00`).getTime() - (days - 1) * NGAY_MS)
  const trongKy = { ...KHONG_HUY, createdAt: { $gte: tu } }

  const [tongQuan, theoNgay, theoThu, khachMua, sanPhamBanChay, trangThai] = await Promise.all([
    getTongQuan(),
    DonHang.aggregate([
      { $match: trongKy },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } }, doanh_thu: { $sum: '$tien_thanh_toan' } } },
    ]),
    // $dayOfWeek: 1 = Chủ nhật ... 7 = Thứ bảy
    DonHang.aggregate([
      { $match: trongKy },
      { $group: { _id: { $dayOfWeek: { date: '$createdAt', timezone: TZ } }, so_don: { $sum: 1 } } },
    ]),
    // Mỗi khách đã mua bao nhiêu đơn → tỷ lệ khách mua từ 2 đơn trở lên
    DonHang.aggregate([
      { $match: KHONG_HUY },
      { $group: { _id: '$nguoi_dung_id', so_don: { $sum: 1 } } },
      { $group: { _id: null, khach: { $sum: 1 }, quay_lai: { $sum: { $cond: [{ $gte: ['$so_don', 2] }, 1, 0] } } } },
    ]),
    getSanPhamBanChay(5),
    getDonHangTrangThai(),
  ])

  // Điền đủ từng ngày trong kỳ (ngày không có đơn = 0) để biểu đồ liền mạch
  const map = Object.fromEntries(theoNgay.map(d => [d._id, d.doanh_thu]))
  const doanhThuNgay = Array.from({ length: days }, (_, i) => {
    const key = ngayVN(new Date(tu.getTime() + i * NGAY_MS))
    return { ngay: key, doanh_thu: map[key] || 0 }
  })
  const soDonTheoThu = Array.from({ length: 7 }, (_, i) => theoThu.find(d => d._id === i + 1)?.so_don || 0)
  const { khach = 0, quay_lai = 0 } = khachMua[0] || {}

  return {
    ...tongQuan,
    soNgay: days,
    doanhThuNgay,
    soDonTheoThu,
    khachDaMua: khach,
    khachQuayLai: quay_lai,
    sanPhamBanChay,
    trangThaiDon: trangThai,
  }
}
