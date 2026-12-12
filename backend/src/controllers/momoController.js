import { asyncHandler } from '../utils/asyncHandler.js'
import * as momoService from '../services/momoService.js'

export const createPayment = asyncHandler(async (req, res) => {
  res.json(await momoService.createPayment(req.body))
})

// MoMo server gọi: chỉ cần trả 204
export const handleIpn = asyncHandler(async (req, res) => {
  await momoService.xuLyKetQua(req.body)
  res.status(204).send()
})

// Trang kết quả gửi lại query MoMo trả về để server kiểm chữ ký và cập nhật đơn
export const xacNhan = asyncHandler(async (req, res) => {
  res.json(await momoService.xuLyKetQua(req.body))
})
