import DonHang from '../models/DonHang.js'
import SanPham from '../models/SanPham.js'
import NguoiDung from '../models/NguoiDung.js'
import DanhGia from '../models/DanhGia.js'
import { AppError } from '../utils/appError.js'
import { chatWithGroq } from '../utils/groqClient.js'

export async function chat({ message, history = [] }) {
  if (!message) throw new AppError('Thiếu nội dung', 400)
  if (!process.env.GROQ_API_KEY) {
    throw new AppError('API key chưa được cấu hình', 500)
  }

  const now = new Date()
  const normalizedQuestion = message.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
  const recentContext = history.slice(-4).map((turn) => turn.text || '').join(' ').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
  const priceRankCue = /(?:gia).{0,24}(?:cao|thap|dat|re)|(?:cao nhat|dat nhat|thap nhat|re nhat)/.test(normalizedQuestion)
  const priceFollowUp = /(?:con|the|vay|loai nao|cai nao)/.test(normalizedQuestion)
    && /(?:gia|san pham|cao nhat|dat nhat|thap nhat|re nhat)/.test(recentContext)
  const asksPriceRanking = priceRankCue || priceFollowUp
  const asksExpensive = /(?:cao nhat|dat nhat|gia cao|dat hon)/.test(normalizedQuestion)
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)

  const [
    allOrders,
    thisMonthOrders,
    lastMonthOrders,
    allProducts,
    lowStockProducts,
    totalCustomers,
    newCustomers,
    recentReviews,
  ] = await Promise.all([
    DonHang.find({}).select('trang_thai tien_thanh_toan phuong_thuc_tt chi_tiet createdAt'),
    DonHang.find({ createdAt: { $gte: startOfMonth } }).select('trang_thai tien_thanh_toan chi_tiet'),
    DonHang.find({ createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } }).select('trang_thai tien_thanh_toan'),
    SanPham.find({ trang_thai: true }).populate('danh_muc_id', 'ten_danh_muc').select('ten_san_pham ma_san_pham gia_ban so_luong_ton danh_muc_id'),
    SanPham.find({ trang_thai: true, so_luong_ton: { $lte: 5 } }).select('ten_san_pham ma_san_pham so_luong_ton').sort({ so_luong_ton: 1 }),
    NguoiDung.countDocuments({}),
    NguoiDung.countDocuments({ createdAt: { $gte: startOfMonth } }),
    DanhGia.find({}).sort({ createdAt: -1 }).limit(5).select('diem_danh_gia noi_dung'),
  ])

  const ordersByStatus = {}
  let totalRevenue = 0
  let thisMonthRevenue = 0
  let lastMonthRevenue = 0

  allOrders.forEach((o) => {
    ordersByStatus[o.trang_thai] = (ordersByStatus[o.trang_thai] || 0) + 1
    if (o.trang_thai !== 'huy') totalRevenue += o.tien_thanh_toan || 0
  })
  thisMonthOrders.forEach((o) => {
    if (o.trang_thai !== 'huy') thisMonthRevenue += o.tien_thanh_toan || 0
  })
  lastMonthOrders.forEach((o) => {
    if (o.trang_thai !== 'huy') lastMonthRevenue += o.tien_thanh_toan || 0
  })

  const salesMap = {}
  allOrders.forEach((o) => {
    if (o.trang_thai !== 'huy') {
      o.chi_tiet?.forEach((item) => {
        const id = item.san_pham_id?.toString()
        if (id) salesMap[id] = (salesMap[id] || 0) + (item.so_luong || 0)
      })
    }
  })
  const topSalesIds = Object.entries(salesMap).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const topProducts = topSalesIds.map(([id, qty]) => {
    const p = allProducts.find((prod) => prod._id.toString() === id)
    return p ? `${p.ten_san_pham} (${p.ma_san_pham}): ${qty} cái đã bán` : null
  }).filter(Boolean)

  const priceRankedProducts = asksPriceRanking
    ? [...allProducts]
        .sort((a, b) => asksExpensive ? b.gia_ban - a.gia_ban : a.gia_ban - b.gia_ban)
        .slice(0, 5)
        .map((p) => `- ${p.ten_san_pham} (${p.ma_san_pham}): ${fmt(p.gia_ban)}, tồn ${p.so_luong_ton}`)
        .join('\n')
    : ''

  const payMap = {}
  allOrders.forEach((o) => {
    payMap[o.phuong_thuc_tt] = (payMap[o.phuong_thuc_tt] || 0) + 1
  })

  const avgRating = recentReviews.length
    ? (recentReviews.reduce((s, r) => s + (r.diem_danh_gia || 0), 0) / recentReviews.length).toFixed(1)
    : 'N/A'

  const fmt = (n) => new Intl.NumberFormat('vi-VN').format(Math.round(n)) + 'đ'
  const pctChange = (a, b) => b === 0 ? '(tháng trước chưa có dữ liệu)' : `${((a - b) / b * 100).toFixed(1)}% so với tháng trước`
  const statusLabels = {
    cho_xac_nhan: 'Chờ xác nhận',
    dang_giao: 'Đang giao',
    da_giao: 'Đã giao',
    huy: 'Đã hủy',
    cho_thanh_toan: 'Chờ thanh toán',
  }
  const payLabels = { cod: 'COD', bank_transfer: 'Chuyển khoản', momo: 'MoMo' }

  const dataContext = `
=== DỮ LIỆU THỰC CỬA HÀNG TECHPARTS (${now.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}) ===

📦 ĐƠN HÀNG:
- Tổng đơn tất cả thời gian: ${allOrders.length}
${Object.entries(ordersByStatus).map(([k, v]) => `  • ${statusLabels[k] || k}: ${v} đơn`).join('\n')}
- Đơn hàng tháng này: ${thisMonthOrders.length}

💰 DOANH THU (không tính đơn hủy):
- Tổng doanh thu: ${fmt(totalRevenue)}
- Tháng này: ${fmt(thisMonthRevenue)} (${pctChange(thisMonthRevenue, lastMonthRevenue)})
- Tháng trước: ${fmt(lastMonthRevenue)}

💳 PHƯƠNG THỨC THANH TOÁN:
${Object.entries(payMap).map(([k, v]) => `  • ${payLabels[k] || k}: ${v} đơn`).join('\n')}

👥 KHÁCH HÀNG:
- Tổng: ${totalCustomers} khách hàng đăng ký
- Mới tháng này: ${newCustomers} khách

🛒 SẢN PHẨM:
- Đang kinh doanh: ${allProducts.length} sản phẩm
- Sắp hết hàng (≤5 cái): ${lowStockProducts.length} sản phẩm
${lowStockProducts.slice(0, 8).map((p) => `  • ${p.ten_san_pham} (${p.ma_san_pham}): còn ${p.so_luong_ton}`).join('\n')}

🏆 TOP 5 SẢN PHẨM BÁN CHẠY:
${topProducts.length ? topProducts.map((p, i) => `  ${i + 1}. ${p}`).join('\n') : '  Chưa có dữ liệu'}

⭐ ĐÁNH GIÁ GẦN ĐÂY (trung bình: ${avgRating}⭐):
${recentReviews.map((r) => `  • ${r.diem_danh_gia}⭐: "${r.noi_dung?.slice(0, 80) || 'Không có nội dung'}"`).join('\n') || '  Chưa có đánh giá'}

${asksPriceRanking ? `=== SẢN PHẨM ${asksExpensive ? 'GIÁ CAO NHẤT' : 'GIÁ THẤP NHẤT'} (đang kinh doanh) ===\n${priceRankedProducts || 'Không có dữ liệu sản phẩm'}` : ''}
`

  const systemPrompt = `Bạn là trợ lý AI phân tích kinh doanh thông minh cho admin cửa hàng TechParts - chuyên linh kiện điện tử.

${dataContext}

NHIỆM VỤ:
- Phân tích dữ liệu thực tế trên và trả lời câu hỏi của admin
- Đưa ra nhận xét, insight và gợi ý hành động cụ thể khi phù hợp
- Dùng ngôn ngữ tiếng Việt, thân thiện và chuyên nghiệp
- Dùng emoji và markdown (**bold**, bullet point) để dễ đọc
- Chỉ trả lời đúng trọng tâm câu hỏi; chỉ dùng phần dữ liệu liên quan trực tiếp
- Không tự liệt kê sản phẩm, đơn hàng hoặc số liệu nếu admin không hỏi đến
- Nếu câu hỏi nằm ngoài dữ liệu được cung cấp, nói rõ chưa có dữ liệu để kết luận; không suy đoán hoặc đổi chủ đề sang sản phẩm
- Khi hỏi sản phẩm giá cao/thấp nhất, dùng đúng bảng xếp hạng giá trong dữ liệu và nêu tối đa 5 sản phẩm
- Ngắn gọn, súc tích, tập trung vào thông tin có giá trị`

  const messages = [{ role: 'system', content: systemPrompt }]
  for (const turn of history) {
    if (turn.role && turn.text) {
      messages.push({ role: turn.role === 'user' ? 'user' : 'assistant', content: turn.text })
    }
  }
  messages.push({ role: 'user', content: message })

  let reply = ''
  try {
    reply = await chatWithGroq({
      messages,
      temperature: 0.5,
      max_tokens: 1024,
      fallbackMessage: 'Lỗi Groq API',
    })
  } catch (err) {
    if (err.message?.includes('Access denied') || err.message?.includes('network settings')) {
      reply = `⚠️ **Lỗi kết nối Groq AI (Cloudflare WAF):** ${err.message}\n\nMáy chủ Groq tạm thời từ chối IP mạng hiện tại. Bạn vui lòng bật **1.1.1.1 (Cloudflare WARP)** hoặc đổi kết nối mạng để sử dụng tính năng phân tích AI.`
    } else {
      reply = `⚠️ **Không thể kết nối với Groq AI:** ${err.message}`
    }
  }

  return { reply: reply || 'Không thể trả lời lúc này.' }
}

