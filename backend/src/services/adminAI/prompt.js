// Toàn bộ chữ gửi cho AI nằm ở đây: dữ liệu cửa hàng + hướng dẫn trả lời
const fmt = (n) => new Intl.NumberFormat('vi-VN').format(Math.round(n)) + 'đ'
const pctChange = (a, b) => (b === 0 ? '(tháng trước chưa có dữ liệu)' : `${((a - b) / b * 100).toFixed(1)}% so với tháng trước`)
const lines = (obj, labels, unit) => Object.entries(obj).map(([k, v]) => `  • ${labels[k] || k}: ${v} ${unit}`).join('\n')

const STATUS_LABELS = {
  cho_thanh_toan: 'Chờ thanh toán', cho_xac_nhan: 'Chờ xác nhận', dang_giao: 'Đang giao', da_giao: 'Đã giao', huy: 'Đã hủy',
}
const PAY_LABELS = { cod: 'COD', bank_transfer: 'Chuyển khoản', momo: 'MoMo' }

const INSTRUCTIONS = `NHIỆM VỤ:
- Phân tích dữ liệu thực tế trên và trả lời câu hỏi của admin
- Đưa ra nhận xét, insight và gợi ý hành động cụ thể khi phù hợp
- Dùng ngôn ngữ tiếng Việt, thân thiện và chuyên nghiệp
- Dùng emoji và markdown (**bold**, bullet point) để dễ đọc
- Chỉ trả lời đúng trọng tâm câu hỏi; chỉ dùng phần dữ liệu liên quan trực tiếp
- Không tự liệt kê sản phẩm, đơn hàng hoặc số liệu nếu admin không hỏi đến
- Nếu câu hỏi nằm ngoài dữ liệu được cung cấp, nói rõ chưa có dữ liệu để kết luận; không suy đoán hoặc đổi chủ đề sang sản phẩm
- Khi hỏi sản phẩm giá cao/thấp nhất, dùng đúng bảng xếp hạng giá trong dữ liệu và nêu tối đa 5 sản phẩm
- Ngắn gọn, súc tích, tập trung vào thông tin có giá trị`

// priceRank: null | 'cao' | 'thap' (admin đang hỏi sản phẩm đắt/rẻ nhất)
function priceSection(products, priceRank) {
  if (!priceRank) return ''
  const sorted = [...products]
    .sort((a, b) => (priceRank === 'cao' ? b.gia_ban - a.gia_ban : a.gia_ban - b.gia_ban))
    .slice(0, 5)
    .map((p) => `- ${p.ten_san_pham} (${p.ma_san_pham}): ${fmt(p.gia_ban)}, tồn ${p.so_luong_ton}`)
  return `=== SẢN PHẨM ${priceRank === 'cao' ? 'GIÁ CAO NHẤT' : 'GIÁ THẤP NHẤT'} (đang kinh doanh) ===\n${sorted.join('\n') || 'Không có dữ liệu sản phẩm'}`
}

export function buildAdminPrompt(s, priceRank) {
  const { revenue: r } = s
  const avgRating = s.recentReviews.length
    ? (s.recentReviews.reduce((t, x) => t + (x.diem_danh_gia || 0), 0) / s.recentReviews.length).toFixed(1)
    : 'N/A'

  return `Bạn là trợ lý AI phân tích kinh doanh thông minh cho admin cửa hàng TechParts - chuyên linh kiện điện tử.

=== DỮ LIỆU THỰC CỬA HÀNG TECHPARTS (${s.now.toLocaleDateString('vi-VN')}) ===

📦 ĐƠN HÀNG:
- Tổng đơn tất cả thời gian: ${s.orderCount}
${lines(s.ordersByStatus, STATUS_LABELS, 'đơn')}
- Đơn hàng tháng này: ${s.thisMonthOrderCount}

💰 DOANH THU (không tính đơn hủy):
- Tổng doanh thu: ${fmt(r.total)}
- Tháng này: ${fmt(r.thisMonth)} (${pctChange(r.thisMonth, r.lastMonth)})
- Tháng trước: ${fmt(r.lastMonth)}

💳 PHƯƠNG THỨC THANH TOÁN:
${lines(s.ordersByPayment, PAY_LABELS, 'đơn')}

👥 KHÁCH HÀNG:
- Tổng: ${s.totalCustomers} khách hàng đăng ký
- Mới tháng này: ${s.newCustomers} khách

🛒 SẢN PHẨM:
- Đang kinh doanh: ${s.products.length} sản phẩm
- Sắp hết hàng (≤5 cái): ${s.lowStock.length} sản phẩm
${s.lowStock.slice(0, 8).map((p) => `  • ${p.ten_san_pham} (${p.ma_san_pham}): còn ${p.so_luong_ton}`).join('\n')}

🏆 TOP 5 SẢN PHẨM BÁN CHẠY:
${s.topSelling.map(({ product: p, qty }, i) => `  ${i + 1}. ${p.ten_san_pham} (${p.ma_san_pham}): ${qty} cái đã bán`).join('\n') || '  Chưa có dữ liệu'}

⭐ ĐÁNH GIÁ GẦN ĐÂY (trung bình: ${avgRating}⭐):
${s.recentReviews.map((x) => `  • ${x.diem_danh_gia}⭐: "${x.noi_dung?.slice(0, 80) || 'Không có nội dung'}"`).join('\n') || '  Chưa có đánh giá'}

${priceSection(s.products, priceRank)}

${INSTRUCTIONS}`
}
