import { asyncHandler } from '../utils/asyncHandler.js'
import * as thongBaoService from '../services/thongBaoService.js'

export const getMine = asyncHandler(async (req, res) => {
  res.json(await thongBaoService.getMine(req.user._id))
})

export const markRead = asyncHandler(async (req, res) => {
  res.json(await thongBaoService.markRead(req.params.id, req.user._id))
})

export const markAllRead = asyncHandler(async (req, res) => {
  res.json(await thongBaoService.markAllRead(req.user._id))
})
