# 🛒 Website Bán Linh Kiện Điện Tử (E-Commerce Electronics Shop)

Dự án website bán linh kiện điện tử hoàn chỉnh, được xây dựng với kiến trúc **MERN Stack (MongoDB, Express, React, Node.js)** kết hợp **Vite** và **Tailwind CSS**. Dự án hỗ trợ tích hợp cổng thanh toán MoMo Sandbox và chatbot AI hỗ trợ khách hàng.

---

## 🛠️ Công Nghệ Sử Dụng

### Frontend

- **Framework:** React.js (với Vite)
- **Styling:** Tailwind CSS, PostCSS
- **Routing:** React Router DOM
- **Charts:** Chart.js, React ChartJS 2 (thống kê doanh thu, đơn hàng)
- **Interactive:** Drag & Drop với `@dnd-kit`
- **Icons:** Lucide React

### Backend

- **Framework:** Node.js, Express.js
- **Database:** MongoDB & Mongoose ORM
- **Security:** Helmet, CORS, Express Rate Limit, BCryptJS
- **Authentication:** JSON Web Tokens (JWT)
- **Email:** Nodemailer (Gửi mail xác thực, thông báo)
- **Tích Hợp:**
  - **MoMo Sandbox:** Cổng thanh toán trực tuyến
  - **Groq AI Key:** Tích hợp chatbot AI tư vấn bán hàng

---

## 📂 Cấu Trúc Dự Án

```text
BanDoDienTu/
├── backend/             # Source code Backend (Node.js/Express)
│   ├── src/             # Thư mục chính chứa controllers, models, routes, seed...
│   ├── server.js        # File khởi chạy server
│   ├── .env.example     # File cấu hình biến môi trường mẫu cho backend
│   └── package.json
│
├── frontend/            # Source code Frontend (React/Vite)
│   ├── src/             # Thư mục components, pages, hooks, contexts...
│   ├── index.html
│   ├── .env.example     # File cấu hình biến môi trường mẫu cho frontend
│   └── package.json
│
├── vercel.json          # Cấu hình deploy Monorepo lên Vercel
└── README.md            # Tài liệu hướng dẫn sử dụng
```

---

## 🚀 Hướng Dẫn Cài Đặt và Chạy Dự Án

### 📋 Yêu Cầu Hệ Thống

Trước khi bắt đầu, hãy đảm bảo máy tính của bạn đã cài đặt:

- **Node.js** (Phiên bản v18 trở lên được khuyến nghị)
- **MongoDB** (Local Database hoặc MongoDB Atlas Cloud)
- **Git**

---

### Bước 1: Tải mã nguồn về máy

Mở Terminal/Command Prompt và chạy lệnh sau:

```bash
git clone https://github.com/wangbao304/BanDoDienTu.git
cd BanDoDienTu
```

---

### Bước 2: Cấu hình và Chạy Backend

1. **Di chuyển vào thư mục backend:**

   ```bash
   cd backend
   ```

2. **Cài đặt các thư viện phụ thuộc:**

   ```bash
   npm install
   ```

3. **Cấu hình Biến môi trường (`.env`):**
   - Copy file `.env.example` thành `.env`:
     ```bash
     cp .env.example .env
     ```
   - Mở file `.env` mới tạo và điền các thông số tương ứng (Chuỗi kết nối MongoDB, Secret JWT, thông số Mailer, MoMo Sandbox, Groq API, v.v.).

4. **Khởi tạo dữ liệu mẫu (Seeding Data - Tùy chọn):**
   Để import sẵn các sản phẩm, tài khoản admin mẫu vào database của bạn:

   ```bash
   npm run seed
   ```

5. **Chạy Backend ở chế độ phát triển (Development):**
   ```bash
   npm run dev
   ```
   _Mặc định backend sẽ chạy tại: `http://localhost:5000`_

6. **Chạy test tự động (không cần MongoDB hay tài khoản MoMo thật):**
   ```bash
   npm test
   ```
   _Test dùng MongoDB chạy trong RAM (`mongodb-memory-server`) và giả lập API MoMo. Gồm luồng đặt hàng COD (server tự tính tiền, mã giảm giá, hết hàng), tạo thanh toán MoMo, IPN và trang kết quả (kiểm tra chữ ký, số tiền, xử lý trùng)._

---

### Bước 3: Cấu hình và Chạy Frontend

1. **Mở một tab terminal mới và di chuyển vào thư mục frontend:**

   ```bash
   cd frontend
   ```

2. **Cài đặt các thư viện phụ thuộc:**

   ```bash
   npm install
   ```

3. **Cấu hình Biến môi trường (`.env`):**
   - Tạo file `.env` dựa trên `.env.example`:
     ```bash
     cp .env.example .env
     ```
   - Đảm bảo biến `VITE_API_URL` trỏ đúng vào API Backend của bạn:
     - Chạy Local: `VITE_API_URL=/api` (Vite proxy tới backend :5000)
     - Chạy trên Vercel: `VITE_API_URL=/api`

4. **Khởi chạy Frontend ở chế độ phát triển (Development):**
   ```bash
   npm run dev
   ```
   _Mặc định frontend sẽ chạy tại: `http://localhost:5173` (hoặc cổng bất kỳ do Vite cấp, hãy xem log ở terminal)._

---
