import { asyncHandler } from '../utils/asyncHandler.js'
import * as danhMucService from '../services/danhMucService.js'

export const getAll = asyncHandler(async (_req, res) => {
  res.json(await danhMucService.getAll())
})

export const getById = asyncHandler(async (req, res) => {
  res.json(await danhMucService.getById(req.params.id))
})

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await danhMucService.create(req.body))
})

export const update = asyncHandler(async (req, res) => {
  res.json(await danhMucService.update(req.params.id, req.body))
})

export const remove = asyncHandler(async (req, res) => {
  res.json(await danhMucService.remove(req.params.id))
})
