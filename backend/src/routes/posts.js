import { Router } from 'express'
import {
  getPosts,
  getFeaturedPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
  addComment,
  deleteComment,
  getAllComments,
} from '../controllers/postController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

// Public
router.get('/', getPosts)
router.get('/featured', getFeaturedPosts)
router.get('/admin/all-comments', getAllComments)   // Admin: lấy tất cả comment
router.get('/:id', getPostById)

// Protected
router.post('/', protect, createPost)
router.put('/:id', protect, updatePost)
router.delete('/:id', protect, deletePost)
router.put('/:id/like', protect, toggleLike)
router.post('/:id/comment', protect, addComment)
router.delete('/:id/comment/:commentId', protect, deleteComment)

export default router