import { asyncHandler } from '../utils/asyncHandler.js'
import * as khuyenMaiService from '../services/khuyenMaiService.js'

export const getAll = asyncHandler(async (_req, res) => {
  res.json(await khuyenMaiService.getAll())
})

export const kiemTraMa = asyncHandler(async (req, res) => {
  res.json(await khuyenMaiService.kiemTraMa(req.params.ma))
})

export const getById = asyncHandler(async (req, res) => {
  res.json(await khuyenMaiService.getById(req.params.id))
})

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await khuyenMaiService.create(req.body))
})

export const update = asyncHandler(async (req, res) => {
  res.json(await khuyenMaiService.update(req.params.id, req.body))
})

export const remove = asyncHandler(async (req, res) => {
  res.json(await khuyenMaiService.remove(req.params.id))
})
