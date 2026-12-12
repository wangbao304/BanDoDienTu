# Website Bán Linh Kiện Điện Tử

Website bán linh kiện điện tử (Arduino, ESP32, cảm biến, module...) xây dựng bằng **MERN Stack**: React + Vite + Tailwind CSS ở frontend, Node.js + Express + MongoDB ở backend.

**Chức năng chính:** xem và tìm sản phẩm, giỏ hàng, đặt hàng (COD / MoMo Sandbox), mã khuyến mãi, đánh giá sản phẩm, chatbot AI tư vấn (Groq), trang quản trị cho admin và nhân viên (đơn hàng, sản phẩm, khách hàng, thống kê doanh thu).

Demo: https://quanglinhkien.vercel.app

## Cách chạy

Yêu cầu: Node.js 18+ và MongoDB (cài trên máy hoặc MongoDB Atlas).

```bash
git clone https://github.com/wangbao304/BanDoDienTu.git
cd BanDoDienTu
```

**Backend** (chạy tại http://localhost:5000):

```bash
cd backend
npm install
cp .env.example .env   # điền MONGODB_CONNECTIONSTRING, JWT_SECRET (Groq, MoMo, email nếu cần)
npm run seed           # tạo dữ liệu mẫu (tùy chọn)
npm run dev
```

**Frontend** (mở terminal khác, chạy tại http://localhost:3000):

```bash
cd frontend
npm install
npm run dev
```

Tài khoản mẫu sau khi seed: `admin@techparts.vn` / `123456`.

Chạy test backend: `cd backend && npm test`.
