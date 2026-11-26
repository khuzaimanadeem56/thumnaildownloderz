import mongoose from 'mongoose'

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 200,
    },
    excerpt: { type: String, default: '', trim: true, maxlength: 500 },
    content: { type: String, required: true, maxlength: 100000 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    category: { type: String, default: 'YouTube Tips', trim: true, maxlength: 60 },
  },
  { timestamps: true },
)

export default mongoose.model('Blog', blogSchema)
