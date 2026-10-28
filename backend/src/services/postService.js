import jwt from 'jsonwebtoken'
import Post from '../models/Post.js'
import NguoiDung from '../models/NguoiDung.js'
import { AppError } from '../utils/appError.js'

const JWT_SECRET = process.env.JWT_SECRET || 'techparts_secret_key_2024'

async function getUserFromToken(authorization) {
  try {
    if (!authorization?.startsWith('Bearer ')) return null
    const decoded = jwt.verify(authorization.split(' ')[1], JWT_SECRET)
    return await NguoiDung.findById(decoded.id).select('-mat_khau')
  } catch {
    return null
  }
}

function assertAuthorOrAdmin(post, user) {
  const isAdmin = user.vai_tro === 'admin'
  if (post.author.toString() !== user._id.toString() && !isAdmin) {
    throw new AppError('Not authorized', 403)
  }
}

export async function getPosts(query, authorization) {
  const { category, search, page = 1, limit = 10 } = query
  const currentUser = await getUserFromToken(authorization)
  const isAdmin = currentUser?.vai_tro === 'admin'

  const filter = isAdmin ? {} : { published: true }
  if (category) filter.category = category
  if (search) filter.$text = { $search: search }

  const skip = (Number(page) - 1) * Number(limit)
  const posts = await Post.find(filter)
    .populate('author', 'ho_ten')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))

  const total = await Post.countDocuments(filter)
  return { posts, total, page: Number(page), pages: Math.ceil(total / Number(limit)) }
}

export async function getFeaturedPosts() {
  return Post.find({ featured: true, published: true })
    .populate('author', 'ho_ten')
    .sort({ createdAt: -1 })
    .limit(3)
}

export async function getPostById(id) {
  const post = await Post.findById(id).populate('author', 'ho_ten')
  if (!post) throw new AppError('Post not found', 404)
  return post
}

export async function createPost(body, userId) {
  return Post.create({ ...body, author: userId })
}

export async function updatePost(id, body, user) {
  const post = await Post.findById(id)
  if (!post) throw new AppError('Post not found', 404)
  assertAuthorOrAdmin(post, user)
  return Post.findByIdAndUpdate(id, body, { new: true })
}

export async function deletePost(id, user) {
  const post = await Post.findById(id)
  if (!post) throw new AppError('Post not found', 404)
  assertAuthorOrAdmin(post, user)
  await post.deleteOne()
  return { message: 'Post removed' }
}

export async function toggleLike(id, userId) {
  const post = await Post.findById(id)
  if (!post) throw new AppError('Post not found', 404)
  const uid = userId.toString()
  const idx = post.likes.findIndex((likeId) => likeId.toString() === uid)
  if (idx === -1) {
    post.likes.push(userId)
  } else {
    post.likes.splice(idx, 1)
  }
  await post.save()
  return { likes: post.likes.length, liked: idx === -1 }
}

export async function addComment(id, user, text) {
  if (!text?.trim()) throw new AppError('Nội dung bình luận không được trống', 400)

  const post = await Post.findById(id)
  if (!post) throw new AppError('Không tìm thấy bài viết', 404)

  const comment = {
    user: user._id,
    userName: user.ho_ten || user.name || 'Người dùng',
    text: text.trim(),
    createdAt: new Date(),
  }
  post.comments.push(comment)
  await post.save()

  const savedComment = post.comments[post.comments.length - 1]
  return {
    comment: {
      _id: savedComment._id,
      user: { _id: user._id, name: comment.userName },
      text: savedComment.text,
      createdAt: savedComment.createdAt,
    },
    total: post.comments.length,
  }
}

export async function deleteComment(postId, commentId, user) {
  const post = await Post.findById(postId)
  if (!post) throw new AppError('Không tìm thấy bài viết', 404)

  const comment = post.comments.id(commentId)
  if (!comment) throw new AppError('Không tìm thấy bình luận', 404)

  const isAdmin = user.vai_tro === 'admin' || user.vai_tro === 'staff'
  const isOwner = comment.user?.toString() === user._id.toString()
  if (!isAdmin && !isOwner) {
    throw new AppError('Không có quyền xóa bình luận này', 403)
  }

  comment.deleteOne()
  await post.save()
  return { message: 'Đã xóa bình luận', total: post.comments.length }
}

export async function getAllComments() {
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

  allComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  return allComments
}
