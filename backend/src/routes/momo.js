import express from 'express'
import { createPayment, handleIpn } from '../controllers/momoController.js'

const router = express.Router()

router.post('/create', createPayment)
router.post('/ipn', handleIpn)

export default router
