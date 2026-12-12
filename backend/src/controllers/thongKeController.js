import { asyncHandler } from '../utils/asyncHandler.js'
import * as thongKeService from '../services/thongKeService.js'

export const getTongQuan = asyncHandler(async (_req, res) => {
  res.json(await thongKeService.getTongQuan())
})

export const getDoanhThu = asyncHandler(async (req, res) => {
  res.json(await thongKeService.getDoanhThu(parseInt(req.query.days) || 12))
})

export const getSanPhamBanChay = asyncHandler(async (req, res) => {
  res.json(await thongKeService.getSanPhamBanChay(parseInt(req.query.limit) || 5))
})

export const getKhachHang = asyncHandler(async (_req, res) => {
  res.json(await thongKeService.getKhachHang())
})

export const getDonHangTrangThai = asyncHandler(async (_req, res) => {
  res.json(await thongKeService.getDonHangTrangThai())
})

export const getDoanhThuThang = asyncHandler(async (req, res) => {
  res.json(await thongKeService.getDoanhThuThang(parseInt(req.query.months) || 12))
})

export const getDanhMuc = asyncHandler(async (_req, res) => {
  res.json(await thongKeService.getDanhMuc())
})

export const getPhuongThucTT = asyncHandler(async (_req, res) => {
  res.json(await thongKeService.getPhuongThucTT())
})

export const getKhachHangMoi = asyncHandler(async (req, res) => {
  res.json(await thongKeService.getKhachHangMoi(parseInt(req.query.months) || 6))
})

export const getDashboard = asyncHandler(async (req, res) => {
  res.json(await thongKeService.getDashboard(Math.min(parseInt(req.query.days) || 30, 365)))
})
