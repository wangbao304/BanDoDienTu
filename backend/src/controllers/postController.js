import { asyncHandler } from '../utils/asyncHandler.js'
import * as postService from '../services/postService.js'

export const getPosts = asyncHandler(async (req, res) => {
  res.json(await postService.getPosts(req.query, req.headers.authorization))
})

export const getFeaturedPosts = asyncHandler(async (_req, res) => {
  res.json(await postService.getFeaturedPosts())
})

export const getPostById = asyncHandler(async (req, res) => {
  res.json(await postService.getPostById(req.params.id))
})

export const createPost = asyncHandler(async (req, res) => {
  res.status(201).json(await postService.createPost(req.body, req.user._id))
})

export const updatePost = asyncHandler(async (req, res) => {
  res.json(await postService.updatePost(req.params.id, req.body, req.user))
})

export const deletePost = asyncHandler(async (req, res) => {
  res.json(await postService.deletePost(req.params.id, req.user))
})

export const toggleLike = asyncHandler(async (req, res) => {
  res.json(await postService.toggleLike(req.params.id, req.user._id))
})

export const addComment = asyncHandler(async (req, res) => {
  res.status(201).json(await postService.addComment(req.params.id, req.user, req.body.text))
})

export const deleteComment = asyncHandler(async (req, res) => {
  res.json(await postService.deleteComment(req.params.id, req.params.commentId, req.user))
})

export const getAllComments = asyncHandler(async (_req, res) => {
  res.json(await postService.getAllComments())
})
