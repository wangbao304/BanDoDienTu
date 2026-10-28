import crypto from 'crypto'
import https from 'https'
import DonHang from '../models/DonHang.js'
import { AppError } from '../utils/appError.js'

function requestMomo(url, momoBody) {
  const parsed = new URL(url)
  const options = {
    hostname: parsed.hostname,
    path: parsed.pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(momoBody),
    },
  }

  return new Promise((resolve, reject) => {
    const momoReq = https.request(options, (r) => {
      let data = ''
      r.on('data', (chunk) => { data += chunk })
      r.on('end', () => {
        try { resolve(JSON.parse(data)) }
        catch { reject(new Error('Invalid MoMo response')) }
      })
    })
    momoReq.on('error', reject)
    momoReq.write(momoBody)
    momoReq.end()
  })
}

export async function createPayment({ amount, orderInfo, orderData }) {
  try {
    return await createPaymentInner({ amount, orderInfo, orderData })
  } catch (err) {
    if (err instanceof AppError) throw err
    console.error('MoMo create error:', err)
    throw err
  }
}

async function createPaymentInner({ amount, orderInfo, orderData }) {
  const {
    MOMO_PARTNER_CODE,
    MOMO_ACCESS_KEY,
    MOMO_SECRET_KEY,
    MOMO_API_URL,
    MOMO_REDIRECT_URL,
    MOMO_IPN_URL,
  } = process.env

  const maDonHang = 'DH' + Date.now()
  const { nguoi_dung_id, ...restOrderData } = orderData
  const donHangData = {
    ...restOrderData,
    ma_don_hang: maDonHang,
    phuong_thuc_tt: 'momo',
    trang_thai: 'cho_thanh_toan',
  }
  if (nguoi_dung_id) donHangData.nguoi_dung_id = nguoi_dung_id
  const savedDonHang = await new DonHang(donHangData).save()

  const requestId = MOMO_PARTNER_CODE + Date.now()
  const orderId = maDonHang
  const redirectUrl = MOMO_REDIRECT_URL
  const ipnUrl = MOMO_IPN_URL
  const requestType = 'payWithMethod'
  const extraData = Buffer.from(JSON.stringify({ donHangId: savedDonHang._id })).toString('base64')
  const lang = 'vi'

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

  const momoRes = await requestMomo(MOMO_API_URL, momoBody)

  if (momoRes.resultCode !== 0) {
    await DonHang.findByIdAndDelete(savedDonHang._id)
    throw new AppError(momoRes.message || 'MoMo từ chối yêu cầu', 400)
  }

  return {
    payUrl: momoRes.payUrl,
    deeplink: momoRes.deeplink,
    ma_don_hang: maDonHang,
    don_hang_id: savedDonHang._id,
  }
}

export async function handleIpn(body) {
  try {
    await handleIpnInner(body)
  } catch (err) {
    if (err instanceof AppError) throw err
    console.error('MoMo IPN error:', err)
    throw err
  }
}

async function handleIpnInner(body) {
  const { MOMO_ACCESS_KEY, MOMO_SECRET_KEY, MOMO_PARTNER_CODE } = process.env
  const {
    orderId, resultCode, amount, extraData,
    requestId, orderInfo, orderType,
    transId, message, payType, responseTime, signature,
  } = body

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
    throw new AppError('Chữ ký không hợp lệ', 400)
  }

  if (resultCode === 0) {
    await DonHang.findOneAndUpdate(
      { ma_don_hang: orderId, trang_thai: 'cho_thanh_toan' },
      { trang_thai: 'cho_xac_nhan' }
    )
  } else {
    await DonHang.findOneAndUpdate(
      { ma_don_hang: orderId, trang_thai: 'cho_thanh_toan' },
      { trang_thai: 'huy' }
    )
  }
}
