import { asyncHandler } from '../utils/asyncHandler.js'
import * as chatbotService from '../services/chatbot/index.js'
import { layNhatKy } from '../services/chatbot/log.js'
import * as hoanTienService from '../services/hoanTienService.js'

// user lấy từ token (optionalAuth), không lấy từ body: khách không tự xưng là người khác được
export const chat = asyncHandler(async (req, res) => {
  const { message, history } = req.body
  res.json(await chatbotService.chat({ message, history, user: req.user || null, ip: req.ip }))
})

export const nhatKy = asyncHandler(async (req, res) => {
  res.json(await layNhatKy(req.query))
})

export const dsHoanTien = asyncHandler(async (req, res) => {
  res.json(await hoanTienService.getAll(req.query))
})

export const xuLyHoanTien = asyncHandler(async (req, res) => {
  res.json(await hoanTienService.xuLy(req.params.id, req.body, req.user))
})
