import { AppError } from '../utils/appError.js'

// Không khớp route nào
export const notFound = (_req, res) => res.status(404).json({ message: 'Route not found' })

// Mọi lỗi (service throw, asyncHandler chuyển tới) đều về đây và trả JSON { message }
export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message })
  }
  if (err.code === 11000) {
    return res.status(400).json({ message: err.message || 'Dữ liệu đã tồn tại.' })
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message })
  }
  console.error(err.stack)
  res.status(500).json({ message: err.message || 'Internal server error' })
}
