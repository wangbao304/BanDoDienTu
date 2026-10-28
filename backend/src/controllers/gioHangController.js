import { asyncHandler } from '../utils/asyncHandler.js'
import * as gioHangService from '../services/gioHangService.js'

export const getById = asyncHandler(async (req, res) => {
  res.json(await gioHangService.getById(req.params.id))
})

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await gioHangService.create(req.body))
})

export const themSanPham = asyncHandler(async (req, res) => {
  res.json(await gioHangService.themSanPham(req.params.id, req.body))
})

export const xoaSanPham = asyncHandler(async (req, res) => {
  res.json(await gioHangService.xoaSanPham(req.params.id, req.params.san_pham_id))
})

export const remove = asyncHandler(async (req, res) => {
  res.json(await gioHangService.remove(req.params.id))
})
