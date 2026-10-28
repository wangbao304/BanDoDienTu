import { asyncHandler } from '../utils/asyncHandler.js'
import * as nhanVienService from '../services/nhanVienService.js'

export const getAll = asyncHandler(async (_req, res) => {
  res.json(await nhanVienService.getAll())
})

export const getById = asyncHandler(async (req, res) => {
  res.json(await nhanVienService.getById(req.params.id))
})

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await nhanVienService.create(req.body))
})

export const update = asyncHandler(async (req, res) => {
  res.json(await nhanVienService.update(req.params.id, req.body))
})

export const remove = asyncHandler(async (req, res) => {
  res.json(await nhanVienService.remove(req.params.id))
})
