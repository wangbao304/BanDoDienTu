import * as nhanVienService from '../services/nhanVienService.js'
import { crudController } from '../utils/crud.js'

export const { getAll, getById, create, update, remove } = crudController(nhanVienService)
