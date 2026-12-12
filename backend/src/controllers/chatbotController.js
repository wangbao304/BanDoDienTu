import { asyncHandler } from '../utils/asyncHandler.js'
import * as chatbotService from '../services/chatbot/index.js'

export const chat = asyncHandler(async (req, res) => {
  const data = await chatbotService.chat(req.body)
  res.json(data)
})
