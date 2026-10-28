import { asyncHandler } from '../utils/asyncHandler.js'
import * as hoaDonService from '../services/hoaDonService.js'

export const getAll = asyncHandler(async (_req, res) => {
  res.json(await hoaDonService.getAll())
})

export const getById = asyncHandler(async (req, res) => {
  res.json(await hoaDonService.getById(req.params.id))
})

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await hoaDonService.create(req.body))
})

export const updateTrangThai = asyncHandler(async (req, res) => {
  res.json(await hoaDonService.updateTrangThai(req.params.id, req.body.trang_thai_tt))
})
