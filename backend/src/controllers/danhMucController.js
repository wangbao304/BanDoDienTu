import * as danhMucService from '../services/danhMucService.js'
import { crudController } from '../utils/crud.js'

export const { getAll, getById, create, update, remove } = crudController(danhMucService)
