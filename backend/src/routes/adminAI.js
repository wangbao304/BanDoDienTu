import express from 'express'
import { protect, requireAdmin } from '../middleware/auth.js'
import { chat } from '../controllers/adminAIController.js'

const router = express.Router()

router.post('/', protect, requireAdmin, chat)

export default router

