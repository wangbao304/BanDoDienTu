import express from 'express'
import crypto from 'crypto'
import https from 'https'
import DonHang from '../models/DonHang.js'

const router = express.Router()

// ─── POST /api/momo/create ───────────────────────────────────────────────────
// Tạo đơn hàng + lấy payUrl từ MoMo
router.post('/create', async (req, res) => {
  try {
    const {
      MOMO_PARTNER_CODE,
      MOMO_ACCESS_KEY,
      MOMO_SECRET_KEY,
      MOMO_API_URL,
      MOMO_REDIRECT_URL,
      MOMO_IPN_URL,
    } = process.env

    const { amount, orderInfo, orderData } = req.body

    // 1. Tạo đơn hàng trong DB trước
    const maDonHang = 'DH' + Date.now()
    // Loại bỏ nguoi_dung_id nếu null/undefined (khách vãng lai)
    const { nguoi_dung_id, ...restOrderData } = orderData
    const donHangData = {
      ...restOrderData,
      ma_don_hang: maDonHang,
      phuong_thuc_tt: 'momo',
      trang_thai: 'cho_thanh_toan', // chờ MoMo xác nhận thanh toán
    }
    if (nguoi_dung_id) donHangData.nguoi_dung_id = nguoi_dung_id
    const donHang = new DonHang(donHangData)
    const savedDonHang = await donHang.save()

    // 2. Tạo request MoMo
    const requestId = MOMO_PARTNER_CODE + Date.now()
    const orderId = maDonHang                  // dùng luôn mã đơn hàng
    const redirectUrl = MOMO_REDIRECT_URL
    const ipnUrl = MOMO_IPN_URL
    const requestType = 'payWithMethod'
    const extraData = Buffer.from(JSON.stringify({ donHangId: savedDonHang._id })).toString('base64')
    const lang = 'vi'

    // 3. Tạo chữ ký HMAC-SHA256
    const rawSignature =
      `accessKey=${MOMO_ACCESS_KEY}` +
      `&amount=${amount}` +
      `&extraData=${extraData}` +
      `&ipnUrl=${ipnUrl}` +
      `&orderId=${orderId}` +
      `&orderInfo=${orderInfo}` +
      `&partnerCode=${MOMO_PARTNER_CODE}` +
      `&redirectUrl=${redirectUrl}` +
      `&requestId=${requestId}` +
      `&requestType=${requestType}`

    const signature = crypto
      .createHmac('sha256', MOMO_SECRET_KEY)
      .update(rawSignature)
      .digest('hex')

    const momoBody = JSON.stringify({
      partnerCode: MOMO_PARTNER_CODE,
      accessKey: MOMO_ACCESS_KEY,
      requestId,
      amount,
      orderId,
      orderInfo,
      redirectUrl,
      ipnUrl,
      extraData,
      requestType,
      signature,
      lang,
    })

    // 4. Gọi MoMo API
    const url = new URL(MOMO_API_URL)
    const options = {
      hostname: url.hostname,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(momoBody),
      },
    }

    const momoRes = await new Promise((resolve, reject) => {
      const momoReq = https.request(options, (r) => {
        let data = ''
        r.on('data', chunk => { data += chunk })
        r.on('end', () => {
          try { resolve(JSON.parse(data)) }
          catch { reject(new Error('Invalid MoMo response')) }
        })
      })
      momoReq.on('error', reject)
      momoReq.write(momoBody)
      momoReq.end()
    })

    if (momoRes.resultCode !== 0) {
      // Xóa đơn hàng nếu MoMo báo lỗi
      await DonHang.findByIdAndDelete(savedDonHang._id)
      return res.status(400).json({ message: momoRes.message || 'MoMo từ chối yêu cầu' })
    }

    res.json({
      payUrl: momoRes.payUrl,
      deeplink: momoRes.deeplink,
      ma_don_hang: maDonHang,
      don_hang_id: savedDonHang._id,
    })
  } catch (err) {
    console.error('MoMo create error:', err)
    res.status(500).json({ message: err.message })
  }
})

// ─── POST /api/momo/ipn ──────────────────────────────────────────────────────
// MoMo gọi endpoint này sau khi thanh toán xong (webhook)
router.post('/ipn', async (req, res) => {
  try {
    const { MOMO_ACCESS_KEY, MOMO_SECRET_KEY, MOMO_PARTNER_CODE } = process.env
    const {
      orderId, resultCode, amount, extraData,
      requestId, orderInfo, orderType,
      transId, message, payType, responseTime, signature,
    } = req.body

    // Xác minh chữ ký
    const rawSignature =
      `accessKey=${MOMO_ACCESS_KEY}` +
      `&amount=${amount}` +
      `&extraData=${extraData}` +
      `&message=${message}` +
      `&orderId=${orderId}` +
      `&orderInfo=${orderInfo}` +
      `&orderType=${orderType}` +
      `&partnerCode=${MOMO_PARTNER_CODE}` +
      `&payType=${payType}` +
      `&requestId=${requestId}` +
      `&responseTime=${responseTime}` +
      `&resultCode=${resultCode}` +
      `&transId=${transId}`

    const check = crypto.createHmac('sha256', MOMO_SECRET_KEY).update(rawSignature).digest('hex')
    if (check !== signature) {
      return res.status(400).json({ message: 'Chữ ký không hợp lệ' })
    }

    // Cập nhật trạng thái đơn hàng (chỉ cập nhật nếu đơn hàng đang ở trạng thái chờ thanh toán)
    if (resultCode === 0) {
      // Thanh toán thành công → chuyển sang chờ xác nhận (admin xử lý)
      await DonHang.findOneAndUpdate(
        { ma_don_hang: orderId, trang_thai: 'cho_thanh_toan' },
        { trang_thai: 'cho_xac_nhan' }
      )
    } else {
      // Thanh toán thất bại → hủy đơn
      await DonHang.findOneAndUpdate(
        { ma_don_hang: orderId, trang_thai: 'cho_thanh_toan' },
        { trang_thai: 'huy' }
      )
    }

    res.status(204).send()
  } catch (err) {
    console.error('MoMo IPN error:', err)
    res.status(500).json({ message: err.message })
  }
})

export default router
