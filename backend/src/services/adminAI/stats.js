// Gom số liệu cửa hàng từ MongoDB để đưa vào prompt cho AI
import DonHang from '../../models/DonHang.js'
import SanPham from '../../models/SanPham.js'
import NguoiDung from '../../models/NguoiDung.js'
import DanhGia from '../../models/DanhGia.js'

const sum = (orders) => orders.reduce((s, o) => s + (o.trang_thai === 'huy' ? 0 : o.tien_thanh_toan || 0), 0)
const countBy = (list, key) => list.reduce((m, x) => ({ ...m, [x[key]]: (m[x[key]] || 0) + 1 }), {})

// Top sản phẩm bán chạy (không tính đơn hủy)
function topSelling(orders, products, limit = 5) {
  const sold = {}
  for (const o of orders) {
    if (o.trang_thai === 'huy') continue
    for (const ct of o.chi_tiet || []) {
      const id = ct.san_pham_id?.toString()
      if (id) sold[id] = (sold[id] || 0) + (ct.so_luong || 0)
    }
  }
  const byId = new Map(products.map((p) => [p._id.toString(), p]))
  return Object.entries(sold)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id, qty]) => ({ product: byId.get(id), qty }))
    .filter((x) => x.product)
}

export async function getShopStats(now = new Date()) {
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  const [orders, products, totalCustomers, newCustomers, recentReviews] = await Promise.all([
    DonHang.find().select('trang_thai tien_thanh_toan phuong_thuc_tt chi_tiet createdAt'),
    SanPham.find({ trang_thai: true }).select('ten_san_pham ma_san_pham gia_ban so_luong_ton'),
    NguoiDung.countDocuments(),
    NguoiDung.countDocuments({ createdAt: { $gte: startOfMonth } }),
    DanhGia.find().sort({ createdAt: -1 }).limit(5).select('diem_danh_gia noi_dung'),
  ])

  const thisMonth = orders.filter((o) => o.createdAt >= startOfMonth)
  const lastMonth = orders.filter((o) => o.createdAt >= startOfLastMonth && o.createdAt < startOfMonth)

  return {
    now,
    orderCount: orders.length,
    ordersByStatus: countBy(orders, 'trang_thai'),
    ordersByPayment: countBy(orders, 'phuong_thuc_tt'),
    thisMonthOrderCount: thisMonth.length,
    revenue: { total: sum(orders), thisMonth: sum(thisMonth), lastMonth: sum(lastMonth) },
    totalCustomers,
    newCustomers,
    products,
    lowStock: products.filter((p) => p.so_luong_ton <= 5).sort((a, b) => a.so_luong_ton - b.so_luong_ton),
    topSelling: topSelling(orders, products),
    recentReviews,
  }
}
