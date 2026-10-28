import { asyncHandler } from '../utils/asyncHandler.js'
import * as danhGiaService from '../services/danhGiaService.js'

export const getAll = asyncHandler(async (req, res) => {
  res.json(await danhGiaService.getAll(req.query))
})

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await danhGiaService.create(req.user._id, req.body))
})

export const traLoi = asyncHandler(async (req, res) => {
  res.json(await danhGiaService.traLoi(req.params.id, req.body))
})

export const duyet = asyncHandler(async (req, res) => {
  res.json(await danhGiaService.duyet(req.params.id, req.body.da_duyet))
})

export const remove = asyncHandler(async (req, res) => {
  res.json(await danhGiaService.remove(req.params.id))
})
