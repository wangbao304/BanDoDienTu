import { asyncHandler } from '../utils/asyncHandler.js'
import * as baoCaoService from '../services/baoCaoService.js'

export const getAll = asyncHandler(async (req, res) => {
  res.json(await baoCaoService.getAll(req.query))
})

export const getCuaToi = asyncHandler(async (req, res) => {
  res.json(await baoCaoService.getCuaToi(req.params.nhanVienId))
})

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await baoCaoService.create(req.body))
})

export const update = asyncHandler(async (req, res) => {
  res.json(await baoCaoService.update(req.params.id, req.body))
})

export const remove = asyncHandler(async (req, res) => {
  res.json(await baoCaoService.remove(req.params.id))
})
