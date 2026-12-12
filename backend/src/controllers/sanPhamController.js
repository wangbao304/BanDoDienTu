import * as sanPhamService from '../services/sanPhamService.js'
import { crudController } from '../utils/crud.js'

export const { getAll, getById, create, update, remove } = crudController(sanPhamService)
