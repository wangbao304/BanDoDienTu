// Phải là import đầu tiên: nạp .env trước khi các module khác đọc process.env
import 'dotenv/config'
import app from './src/app.js'

// Vercel (production) và test tự quản lý server, chỉ listen khi chạy local
if (!['production', 'test'].includes(process.env.NODE_ENV)) {
  const PORT = process.env.PORT || 5000
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}

export default app
