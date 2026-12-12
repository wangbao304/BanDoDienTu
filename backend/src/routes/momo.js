import express from 'express'
import { createPayment, handleIpn, xacNhan } from '../controllers/momoController.js'

const router = express.Router()

router.post('/create', createPayment)
router.post('/ipn', handleIpn)
router.post('/xac-nhan', xacNhan)

export default router
