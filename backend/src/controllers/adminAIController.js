import { asyncHandler } from '../utils/asyncHandler.js'
import * as adminAIService from '../services/adminAIService.js'

export const chat = asyncHandler(async (req, res) => {
  const data = await adminAIService.chat(req.body)
  res.json(data)
})
