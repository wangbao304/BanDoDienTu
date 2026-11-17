import { asyncHandler } from '../utils/asyncHandler.js'
import * as nguoiDungService from '../services/nguoiDungService.js'

export const dangNhap = asyncHandler(async (req, res) => {
  const data = await nguoiDungService.dangNhap(req.body)
  res.json(data)
})

export const dangKy = asyncHandler(async (req, res) => {
  const data = await nguoiDungService.dangKy(req.body, req.user)
  res.status(201).json(data)
})

export const quenMatKhau = asyncHandler(async (req, res) => {
  const data = await nguoiDungService.quenMatKhau(req.body.email)
  res.json(data)
})

export const datLaiMatKhau = asyncHandler(async (req, res) => {
  const data = await nguoiDungService.datLaiMatKhau(req.body)
  res.json(data)
})

export const getMe = asyncHandler(async (req, res) => {
  res.json(req.user)
})

export const getById = asyncHandler(async (req, res) => {
  const data = await nguoiDungService.getById(req.params.id)
  res.json(data)
})

export const updateById = asyncHandler(async (req, res) => {
  const data = await nguoiDungService.updateById(req.params.id, req.body, req.user)
  res.json(data)
})

export const doiMatKhau = asyncHandler(async (req, res) => {
  const data = await nguoiDungService.doiMatKhau(req.params.id, req.body)
  res.json(data)
})

export const getAll = asyncHandler(async (req, res) => {
  const data = await nguoiDungService.getAll(req.user)
  res.json(data)
})

export const remove = asyncHandler(async (req, res) => {
  const data = await nguoiDungService.remove(req.params.id, req.user)
  res.json(data)
});