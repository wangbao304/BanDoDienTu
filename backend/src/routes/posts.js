import { Router } from 'express'
import {
  getPosts,
  getFeaturedPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
} from '../controllers/postController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.get('/', getPosts)
router.get('/featured', getFeaturedPosts)
router.get('/:id', getPostById)
router.post('/', protect, createPost)
router.put('/:id', protect, updatePost)
router.delete('/:id', protect, deletePost)
router.put('/:id/like', protect, toggleLike)

export default router