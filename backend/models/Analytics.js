import mongoose from 'mongoose'

const analyticsSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true },
    visits: { type: Number, default: 0, min: 0 },
    searches: { type: Number, default: 0, min: 0 },
    downloads: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
)

export default mongoose.model('Analytics', analyticsSchema)
