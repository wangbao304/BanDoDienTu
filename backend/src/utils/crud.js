import { AppError } from './appError.js'
import { asyncHandler } from './asyncHandler.js'

/**
 * Tạo service CRUD chuẩn cho một Mongoose model.
 * Service nào cần logic riêng thì ghi đè hàm tương ứng: { ...crudService(...), getAll() {...} }
 *
 * @param Model     Mongoose model
 * @param name      tên hiển thị trong thông báo lỗi, ví dụ 'sản phẩm'
 * @param populate  danh sách populate áp dụng cho getAll / getById
 */
export function crudService(Model, { name, populate = [] }) {
  const notFound = () => new AppError(`Không tìm thấy ${name}`, 404)
  const withPopulate = (query) => populate.reduce((q, p) => q.populate(...[p].flat()), query)

  const find = (filter = {}) => withPopulate(Model.find(filter))

  return {
    find, // tìm theo filter tùy chỉnh, có sẵn populate
    getAll: () => find(),

    async getById(id) {
      const item = await withPopulate(Model.findById(id))
      if (!item) throw notFound()
      return item
    },

    create: (body) => new Model(body).save(),

    async update(id, body) {
      const updated = await Model.findByIdAndUpdate(id, body, { new: true, runValidators: true })
      if (!updated) throw notFound()
      return updated
    },

    async remove(id) {
      const deleted = await Model.findByIdAndDelete(id)
      if (!deleted) throw notFound()
      return { message: `Đã xóa ${name}` }
    },
  }
}

/**
 * Tạo controller CRUD chuẩn: chỉ đọc request, gọi service, trả JSON.
 * Lỗi được asyncHandler chuyển về error handler chung.
 */
export function crudController(service) {
  return {
    getAll: asyncHandler(async (req, res) => res.json(await service.getAll(req.query))),
    getById: asyncHandler(async (req, res) => res.json(await service.getById(req.params.id))),
    create: asyncHandler(async (req, res) => res.status(201).json(await service.create(req.body))),
    update: asyncHandler(async (req, res) => res.json(await service.update(req.params.id, req.body))),
    remove: asyncHandler(async (req, res) => res.json(await service.remove(req.params.id))),
  }
}
