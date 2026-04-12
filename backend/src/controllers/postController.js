import Post from '../models/Post.js'
import jwt from 'jsonwebtoken'
import NguoiDung from '../models/NguoiDung.js'

const JWT_SECRET = process.env.JWT_SECRET || 'techparts_secret_key_2024'

// Lấy user từ token nếu có (không bắt buộc)
async function getUserFromToken(req) {
  try {
    const auth = req.headers.authorization
    if (!auth?.startsWith('Bearer ')) return null
    const decoded = jwt.verify(auth.split(' ')[1], JWT_SECRET)
    return await NguoiDung.findById(decoded.id).select('-mat_khau')
  } catch {
    return null
  }
}

export const getPosts = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query

    // Admin được xem tất cả bài viết (kể cả draft)
    const currentUser = await getUserFromToken(req)
    const isAdmin = currentUser?.vai_tro === 'admin'

    const query = isAdmin ? {} : { published: true }
    if (category) query.category = category
    if (search) query.$text = { $search: search }

    const skip = (Number(page) - 1) * Number(limit)
    const posts = await Post.find(query)
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))

    const total = await Post.countDocuments(query)
    res.json({ posts, total, page: Number(page), pages: Math.ceil(total / Number(limit)) })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getFeaturedPosts = async (_req, res) => {
  try {
    const posts = await Post.find({ featured: true, published: true })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(3)
    res.json(posts)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name avatar bio')
    if (!post) return res.status(404).json({ message: 'Post not found' })
    res.json(post)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const createPost = async (req, res) => {
  try {
    const post = await Post.create({ ...req.body, author: req.user._id })
    res.status(201).json(post)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}

export const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found' })
    // Kiểm tra quyền: chính tác giả hoặc admin (vai_tro)
    const isAdmin = req.user.vai_tro === 'admin'
    if (post.author.toString() !== req.user._id.toString() && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' })
    }
    const updated = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(updated)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}

export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found' })
    // Kiểm tra quyền: chính tác giả hoặc admin (vai_tro)
    const isAdmin = req.user.vai_tro === 'admin'
    if (post.author.toString() !== req.user._id.toString() && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' })
    }
    await post.deleteOne()
    res.json({ message: 'Post removed' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found' })
    const userId = req.user._id.toString()
    const idx = post.likes.findIndex(id => id.toString() === userId)
    if (idx === -1) {
      post.likes.push(req.user._id)
    } else {
      post.likes.splice(idx, 1)
    }
    await post.save()
    res.json({ likes: post.likes.length, liked: idx === -1 })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// POST /api/posts/:id/comment — thêm bình luận (phải đăng nhập)
export const addComment = async (req, res) => {
  try {
    const { text } = req.body
    if (!text?.trim()) return res.status(400).json({ message: 'Nội dung bình luận không được trống' })

    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Không tìm thấy bài viết' })

    const comment = {
      user: req.user._id,
      userName: req.user.ho_ten || req.user.name || 'Người dùng',
      text: text.trim(),
      createdAt: new Date(),
    }
    post.comments.push(comment)
    await post.save()

    // Trả về comment vừa thêm (phần tử cuối)
    const savedComment = post.comments[post.comments.length - 1]
    res.status(201).json({
      comment: {
        _id: savedComment._id,
        user: { _id: req.user._id, name: comment.userName },
        text: savedComment.text,
        createdAt: savedComment.createdAt,
      },
      total: post.comments.length,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// DELETE /api/posts/:id/comment/:commentId — xóa bình luận (admin hoặc chính chủ)
export const deleteComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Không tìm thấy bài viết' })

    const comment = post.comments.id(req.params.commentId)
    if (!comment) return res.status(404).json({ message: 'Không tìm thấy bình luận' })

    const isAdmin = req.user.vai_tro === 'admin' || req.user.vai_tro === 'staff'
    const isOwner = comment.user?.toString() === req.user._id.toString()

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'Không có quyền xóa bình luận này' })
    }

    comment.deleteOne()
    await post.save()
    res.json({ message: 'Đã xóa bình luận', total: post.comments.length })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// GET /api/posts/admin/all-comments — admin lấy toàn bộ comment từ tất cả bài viết
export const getAllComments = async (req, res) => {
  try {
    const posts = await Post.find({ 'comments.0': { $exists: true } })
      .select('_id title comments')
      .sort({ updatedAt: -1 })

    const allComments = []
    for (const post of posts) {
      for (const c of post.comments) {
        allComments.push({
          _id: c._id,
          postId: post._id,
          postTitle: post.title,
          userName: c.userName || c.user?.toString() || 'Ẩn danh',
          text: c.text,
          createdAt: c.createdAt,
        })
      }
    }

    // Sắp xếp mới nhất trước
    allComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    res.json(allComments)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}