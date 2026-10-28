import GioHang from '../models/GioHang.js'
import { AppError } from '../utils/appError.js'

export async function getById(id) {
  const item = await GioHang.findById(id).populate('chi_tiet.san_pham_id')
  if (!item) throw new AppError('Không tìm thấy giỏ hàng', 404)
  return item
}

export async function create({ session_id, nguoi_dung_id }) {
  return new GioHang({ session_id, nguoi_dung_id, chi_tiet: [] }).save()
}

export async function themSanPham(id, { san_pham_id, so_luong, don_gia }) {
  const cart = await GioHang.findById(id)
  if (!cart) throw new AppError('Không tìm thấy giỏ hàng', 404)

  const existing = cart.chi_tiet.find((ct) => ct.san_pham_id.toString() === san_pham_id)
  if (existing) {
    existing.so_luong += so_luong
  } else {
    cart.chi_tiet.push({ san_pham_id, so_luong, don_gia })
  }

  await cart.save()
  return cart
}

export async function xoaSanPham(id, sanPhamId) {
  const cart = await GioHang.findById(id)
  if (!cart) throw new AppError('Không tìm thấy giỏ hàng', 404)

  cart.chi_tiet = cart.chi_tiet.filter((ct) => ct.san_pham_id.toString() !== sanPhamId)
  await cart.save()
  return cart
}

export async function remove(id) {
  const deleted = await GioHang.findByIdAndDelete(id)
  if (!deleted) throw new AppError('Không tìm thấy giỏ hàng', 404)
  return { message: 'Đã xóa giỏ hàng' }
}
