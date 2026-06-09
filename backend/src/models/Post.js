import mongoose from 'mongoose'

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    category: { type: String, required: true },
    image: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    readTime: { type: String, default: '5 min read' },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung' }],
    comments: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung' },
        userName: { type: String, default: 'Người dùng' }, // lưu tên để không cần populate
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
)

postSchema.index({ title: 'text', content: 'text', excerpt: 'text' })

export default mongoose.model('Post', postSchema)