# Kiến trúc dự án TechParts (Bán Đồ Điện Tử)

Tài liệu ngắn để đọc lại trước khi phỏng vấn: hệ thống gồm những phần nào, một request đi qua đâu, vì sao code được tổ chức như vậy, và những câu hỏi hay gặp.

## 1. Tổng quan

Website bán linh kiện điện tử (Arduino, ESP32, cảm biến...) với 3 nhóm người dùng:

| Vai trò | Làm được gì |
|---|---|
| Khách hàng | Xem/tìm sản phẩm, giỏ hàng, đặt hàng (COD, chuyển khoản, MoMo), đánh giá, hỏi chatbot |
| Nhân viên (`staff`) | Xử lý đơn hàng, xem sản phẩm, trả lời đánh giá, gửi báo cáo cho quản lý |
| Admin | Toàn quyền: sản phẩm, khách hàng, khuyến mãi, thống kê, đọc báo cáo, trợ lý AI |

Công nghệ: **React + Vite + Tailwind** (frontend), **Node.js + Express + Mongoose/MongoDB** (backend), deploy cả hai lên **Vercel** (backend chạy dạng serverless function).

```
Trình duyệt (React SPA)
   │  axios, gắn JWT vào header Authorization
   ▼
Express  ──►  middleware: helmet, CORS, giới hạn body, rate limit, kết nối DB
   │
   ├─ routes/        khai báo URL + middleware phân quyền
   ├─ controllers/   đọc req, gọi service, trả JSON
   ├─ services/      toàn bộ nghiệp vụ, truy vấn MongoDB
   └─ models/        schema Mongoose
   ▼
MongoDB Atlas          Dịch vụ ngoài: MoMo (thanh toán), Groq (AI), Gmail SMTP (email)
```

## 2. Backend: chia 3 lớp

Ví dụ `PUT /api/san-pham/:id`:

1. `routes/sanPham.js`: `router.put('/:id', protect, requireStaffOrAdmin, update)`
2. `middleware/auth.js`: `protect` giải mã JWT và gắn `req.user`; `requireRole(...)` kiểm tra vai trò.
3. `controllers/sanPhamController.js`: chỉ lấy `req.params.id`, `req.body` rồi gọi service.
4. `services/sanPhamService.js`: cập nhật MongoDB; không thấy thì `throw new AppError('Không tìm thấy sản phẩm', 404)`.
5. Lỗi được `asyncHandler` chuyển tới error handler chung (`middleware/errorHandler.js`), trả `{ message }` với đúng mã HTTP.

`server.js` chỉ nạp `.env` rồi khởi động; cấu hình Express (thứ tự middleware) nằm ở `src/app.js`, CORS ở `config/cors.js`. Test import thẳng `app` mà không mở cổng.

**Vì sao chia lớp?** Mỗi lớp một việc: route lo URL và quyền, controller lo HTTP, service lo nghiệp vụ. Service không biết gì về `req/res` nên dễ test và dùng lại (ví dụ chatbot gọi `thongKeService.getSanPhamBanChay`).

**Tránh lặp code CRUD** (`utils/crud.js`): `crudService(Model, { name, populate })` sinh sẵn `getAll/getById/create/update/remove`, `crudController(service)` sinh sẵn các handler. Service nào có logic riêng chỉ viết phần riêng, ví dụ `sanPhamService.getAll` thêm bộ lọc theo từ khóa, danh mục.

### Bảo mật

- **JWT** hết hạn sau 7 ngày, không có khóa dự phòng: thiếu `JWT_SECRET` là báo lỗi ngay.
- **Phân quyền** bằng middleware `requireRole('admin')`, `requireRole('admin', 'staff', 'nhan_vien')`.
- **Chặn leo quyền khi đăng ký**: service chỉ nhận các trường cho phép, khách không tự đặt `vai_tro: 'admin'` được.
- **Rate limit** riêng cho đăng nhập (10 lần / 15 phút), quên mật khẩu, chatbot, đặt hàng.
- **helmet** (HTTP header an toàn), **CORS** theo danh sách domain, body JSON tối đa 100 KB.
- Mật khẩu băm bằng **bcrypt**; token quên mật khẩu hết hạn sau 15 phút.

### Luồng thanh toán MoMo

1. Frontend gọi `POST /api/momo/create` với danh sách sản phẩm + số lượng + mã giảm giá. Backend **tự tính tiền** (`tinhTien` trong `donHangService`: giá lấy từ DB, phí ship, kiểm lại mã giảm giá, chặn hết hàng), tạo đơn `cho_thanh_toan`, ký request bằng **HMAC SHA256** với secret key, gửi sang MoMo và nhận `payUrl`.
2. Khách thanh toán trên trang MoMo, được chuyển về `/thanh-toan/ket-qua?...` kèm kết quả **có chữ ký**. Trang này gửi lại toàn bộ query lên `POST /api/momo/xac-nhan`.
3. MoMo cũng gọi **IPN** `POST /api/momo/ipn` về server. IPN và xác nhận dùng chung hàm `xuLyKetQua`: tính lại chữ ký (sai là từ chối), so số tiền với đơn, `resultCode === 0` thì đơn chuyển sang `cho_xac_nhan` và gửi thông báo/email, ngược lại `huy`. Chỉ cập nhật khi đơn còn `cho_thanh_toan`, nên nhận 2 lần cũng chỉ xử lý 1 lần. Nhờ có bước 2, chạy local (MoMo không gọi được IPN vào localhost) vẫn cập nhật đúng.

Điểm hay bị hỏi: không tin kết quả ở trang redirect (khách sửa URL được), chỉ tin IPN có chữ ký đúng.

### Chatbot (`services/chatbot/`)

| File | Việc |
|---|---|
| `intent.js` | Đoán ý định bằng luật (regex, từ khóa không dấu); câu mơ hồ thì nhờ AI phân loại |
| `price.js` | Đọc giá từ câu chat: "dưới 100k", "từ 100k đến 300k" → bộ lọc MongoDB |
| `productSearch.js` | Tìm hàng: text index của MongoDB, không ra thì regex, rồi xếp theo độ liên quan |
| `prompts.js` | Ghép system prompt theo ý định, kèm danh sách sản phẩm thật trong kho |
| `replies.js` | Câu trả lời có sẵn khi không cần hoặc không gọi được AI |
| `index.js` | Luồng chính |

Ý tưởng chính: **câu đơn giản không gọi AI** (chào, rẻ nhất, bán chạy... tra bảng `QUICK_ANSWERS`), nên nhanh và rẻ. AI chỉ được gợi ý **mã sản phẩm có trong danh sách đưa vào prompt**, nên không bịa ra hàng không có. AI lỗi hoặc thiếu key thì bot vẫn trả lời bằng tìm kiếm cục bộ.

## 3. Frontend

```
src/
  pages/            trang cho khách (Home, Products, Cart, Checkout...)
  pages/admin/      trang chỉ admin dùng (Dashboard, Khuyến mãi, Khách hàng...)
  pages/nhanvien/   trang chỉ nhân viên dùng (Dashboard, gửi Báo cáo)
  pages/quanly/     trang dùng chung admin + nhân viên, nhận prop role
  components/admin/ AdminLayout, Toast, Pagination, Sidebar, Topbar, AdminAIWidget
  components/admin/dashboard/  thẻ số liệu dùng chung cho trang Tổng quan admin + nhân viên
  config/roles.js   khác biệt theo vai trò: sidebar, api, quyền sửa, màu chủ đạo
  constants/        trạng thái đơn hàng, báo cáo...
  context/          AuthContext (đăng nhập), CartContext (giỏ hàng, lưu localStorage)
  services/api.js   axios: tự gắn token, gặp 401 thì đăng xuất và mở form đăng nhập
  utils/format.js   formatVND, formatDate, formatDateTime
```

- **Phân quyền ở giao diện**: `ProtectedRoute roles={['admin']}` trong `App.jsx`. Đây chỉ là trải nghiệm người dùng; bảo mật thật nằm ở backend.
- **Trang Tổng quan dùng số liệu thật**: một request `GET /api/thong-ke/dashboard` (`thongKeService.getDashboard`) trả doanh thu từng ngày, số đơn theo thứ, tỷ lệ khách quay lại, sản phẩm bán chạy kèm điểm đánh giá trung bình. Không có số gõ cứng.
- **Một trang cho hai vai trò**: `<QuanLyDonHang role="staff" />`. `config/roles.js` quyết định sidebar, quyền (`canEdit`) và màu. Màu truyền bằng biến CSS (`--accent`) nên Tailwind viết `bg-[color:var(--accent)]`, không cần nhân đôi class cho từng màu.

## 4. Câu hỏi phỏng vấn hay gặp

**Vì sao chọn MongoDB?** Dữ liệu dạng tài liệu (đơn hàng chứa sẵn danh sách chi tiết), schema linh hoạt, Mongoose có validate. Nếu cần giao dịch phức tạp nhiều bảng thì SQL phù hợp hơn.

**JWT lưu ở đâu, có rủi ro gì?** Đang lưu `localStorage` nên nếu trang dính XSS thì token có thể bị đọc. Cách chặt hơn: cookie `httpOnly` + `SameSite`.

**Backend chạy serverless thì kết nối DB thế nào?** `config/db.js` giữ một promise kết nối dùng lại giữa các request, tránh mở kết nối mới mỗi lần.

**Xử lý lỗi tập trung thế nào?** Service `throw new AppError(message, status)`, `asyncHandler` bắt lỗi của hàm async, error handler cuối cùng đổi thành JSON. Controller không cần `try/catch`.

**Đã kiểm thử ra sao?** Có test tự động cho đặt hàng và MoMo (Node test runner + supertest + MongoDB chạy trong RAM). Khi refactor, chạy cùng một kịch bản trên code cũ và mới rồi so kết quả.

## 5. Điểm biết là chưa tốt (nên tự nói trước khi bị hỏi)

- **Chưa trừ tồn kho** khi đặt hàng thành công.
- Trang Phân tích (`AdminPhanTich`) vẫn còn khá dài, có thể tách thành component nhỏ.
- Chưa đo lượt xem / lượt truy cập (cần Google Analytics hoặc Vercel Analytics), nên dashboard không hiển thị các số này.
