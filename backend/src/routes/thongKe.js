import express from 'express'
import DonHang from '../models/DonHang.js'
import NguoiDung from '../models/NguoiDung.js'
import SanPham from '../models/SanPham.js'

const router = express.Router()

// GET /api/thong-ke/tong-quan
router.get('/tong-quan', async (req, res) => {
  try {
    const ordersCount = await DonHang.countDocuments({ trang_thai: { $ne: 'huy' } })
    const usersCount = await NguoiDung.countDocuments({ vai_tro: 'customer' })
    
    const revenueAgg = await DonHang.aggregate([
      { $match: { trang_thai: { $ne: 'huy' } } },
      { $group: { _id: null, total: { $sum: '$tien_thanh_toan' } } }
    ])
    const revenue = revenueAgg.length ? revenueAgg[0].total : 0
    
    // Tính số ảo cho view/click dựa trên hoạt động thực
    const viewsCount = ordersCount * 42 + usersCount * 18 + 1420
    const clicksCount = Math.floor(viewsCount * 0.17)

    res.json({
      ordersCount,
      usersCount,
      revenue,
      viewsCount,
      clicksCount
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/thong-ke/doanh-thu
router.get('/doanh-thu', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 12
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    
    const revenueByDay = await DonHang.aggregate([
      { 
        $match: { 
          trang_thai: { $ne: 'huy' },
          createdAt: { $gte: startDate }
        } 
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } },
          doanh_thu: { $sum: '$tien_thanh_toan' },
          so_don: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ])
    
    res.json(revenueByDay)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/thong-ke/san-pham-ban-chay
router.get('/san-pham-ban-chay', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5
    
    const topProducts = await DonHang.aggregate([
      { $match: { trang_thai: { $ne: 'huy' } } },
      { $unwind: '$chi_tiet' },
      {
        $group: {
          _id: '$chi_tiet.san_pham_id',
          da_ban: { $sum: '$chi_tiet.so_luong' },
          doanh_thu: { $sum: { $multiply: ['$chi_tiet.so_luong', '$chi_tiet.don_gia'] } }
        }
      },
      { $sort: { da_ban: -1, doanh_thu: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'sanphams',
          localField: '_id',
          foreignField: '_id',
          as: 'san_pham_info'
        }
      },
      { $unwind: '$san_pham_info' },
      {
        $project: {
          ma_san_pham: '$san_pham_info.ma_san_pham',
          ten_san_pham: '$san_pham_info.ten_san_pham',
          da_ban: 1,
          doanh_thu: 1,
          rating: { $literal: '5.0' },
          hinh_anh: '$san_pham_info.hinh_anh'
        }
      }
    ])
    
    res.json(topProducts)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/thong-ke/khach-hang
router.get('/khach-hang', async (req, res) => {
  try {
    const roles = await NguoiDung.aggregate([
      {
        $group: {
          _id: '$vai_tro',
          count: { $sum: 1 }
        }
      }
    ])
    res.json(roles)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/thong-ke/don-hang-trang-thai
router.get('/don-hang-trang-thai', async (req, res) => {
  try {
    const data = await DonHang.aggregate([
      { $group: { _id: '$trang_thai', count: { $sum: 1 } } }
    ])
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/thong-ke/doanh-thu-thang?months=12
router.get('/doanh-thu-thang', async (req, res) => {
  try {
    const months = parseInt(req.query.months) || 12
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - months + 1)
    startDate.setDate(1)
    startDate.setHours(0, 0, 0, 0)

    const data = await DonHang.aggregate([
      { $match: { trang_thai: { $ne: 'huy' }, createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } },
          doanh_thu: { $sum: '$tien_thanh_toan' },
          so_don: { $sum: 1 },
          gia_tri_tb: { $avg: '$tien_thanh_toan' },
        }
      },
      { $sort: { '_id': 1 } }
    ])
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/thong-ke/danh-muc
router.get('/danh-muc', async (req, res) => {
  try {
    const data = await DonHang.aggregate([
      { $match: { trang_thai: { $ne: 'huy' } } },
      { $unwind: '$chi_tiet' },
      {
        $lookup: {
          from: 'sanphams',
          localField: 'chi_tiet.san_pham_id',
          foreignField: '_id',
          as: 'sp'
        }
      },
      { $unwind: '$sp' },
      {
        $lookup: {
          from: 'danhmucs',
          localField: 'sp.danh_muc_id',
          foreignField: '_id',
          as: 'dm'
        }
      },
      { $unwind: '$dm' },
      {
        $group: {
          _id: '$dm._id',
          ten_danh_muc: { $first: '$dm.ten_danh_muc' },
          doanh_thu: { $sum: { $multiply: ['$chi_tiet.so_luong', '$chi_tiet.don_gia'] } },
          so_luong_ban: { $sum: '$chi_tiet.so_luong' }
        }
      },
      { $sort: { doanh_thu: -1 } },
      { $limit: 8 }
    ])
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/thong-ke/phuong-thuc-tt
router.get('/phuong-thuc-tt', async (req, res) => {
  try {
    const data = await DonHang.aggregate([
      { $match: { trang_thai: { $ne: 'huy' } } },
      {
        $group: {
          _id: '$phuong_thuc_tt',
          count: { $sum: 1 },
          tong_tien: { $sum: '$tien_thanh_toan' }
        }
      },
      { $sort: { tong_tien: -1 } }
    ])
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/thong-ke/khach-hang-moi?months=6
router.get('/khach-hang-moi', async (req, res) => {
  try {
    const months = parseInt(req.query.months) || 6
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - months + 1)
    startDate.setDate(1)
    startDate.setHours(0, 0, 0, 0)

    const data = await NguoiDung.aggregate([
      { $match: { vai_tro: 'customer', createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } },
          so_khach: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ])
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
