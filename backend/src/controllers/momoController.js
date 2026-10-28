import { asyncHandler } from '../utils/asyncHandler.js'
import * as momoService from '../services/momoService.js'

export const createPayment = asyncHandler(async (req, res) => {
  const data = await momoService.createPayment(req.body)
  res.json(data)
})

export const handleIpn = asyncHandler(async (req, res) => {
  await momoService.handleIpn(req.body)
  res.status(204).send()
})
