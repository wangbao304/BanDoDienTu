import { asyncHandler } from '../utils/asyncHandler.js'
import * as baoCaoService from '../services/baoCaoService.js'
import { crudController } from '../utils/crud.js'

export const { getAll, create, update, remove } = crudController(baoCaoService)

export const getCuaToi = asyncHandler(async (req, res) => {
  res.json(await baoCaoService.getCuaToi(req.params.nhanVienId))
})
