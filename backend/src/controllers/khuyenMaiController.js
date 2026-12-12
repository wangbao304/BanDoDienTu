import { asyncHandler } from '../utils/asyncHandler.js'
import * as khuyenMaiService from '../services/khuyenMaiService.js'
import { crudController } from '../utils/crud.js'

export const { getAll, getById, create, update, remove } = crudController(khuyenMaiService)

export const kiemTraMa = asyncHandler(async (req, res) => {
  res.json(await khuyenMaiService.kiemTraMa(req.params.ma))
})
