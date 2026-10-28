import { asyncHandler } from '../utils/asyncHandler.js'
import * as sanPhamService from '../services/sanPhamService.js'

export const getAll = asyncHandler(async (req, res) => {
  res.json(await sanPhamService.getAll(req.query))
})

export const getById = asyncHandler(async (req, res) => {
  res.json(await sanPhamService.getById(req.params.id))
})

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await sanPhamService.create(req.body))
})

export const update = asyncHandler(async (req, res) => {
  res.json(await sanPhamService.update(req.params.id, req.body))
})

export const remove = asyncHandler(async (req, res) => {
  res.json(await sanPhamService.remove(req.params.id))
})
