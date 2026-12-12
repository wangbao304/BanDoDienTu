import { asyncHandler } from '../utils/asyncHandler.js'
import * as donHangService from '../services/donHangService.js'

export const getAll = asyncHandler(async (req, res) => {
  const data = await donHangService.getAll(req.query, req.user)
  res.json(data)
})

export const getById = asyncHandler(async (req, res) => {
  const data = await donHangService.getById(req.params.id)
  res.json(data)
})

export const create = asyncHandler(async (req, res) => {
  const data = await donHangService.create(req.body)
  res.status(201).json(data)
})

export const updateTrangThai = asyncHandler(async (req, res) => {
  const data = await donHangService.updateTrangThai(req.params.id, req.body)
  res.json(data)
})


export const huyDon = asyncHandler(async (req, res) => {
  res.json(await donHangService.huyDon(req.params.id, req.user))
})
