import mongoose from 'mongoose'

const siteConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true, immutable: true },
    announcement: {
      enabled: { type: Boolean, default: false },
      text: { type: String, default: '', maxlength: 300 },
    },
    seo: {
      title: { type: String, default: '', maxlength: 120 },
      description: { type: String, default: '', maxlength: 320 },
      keywords: { type: String, default: '', maxlength: 500 },
    },
    adsenseCode: { type: String, default: '', maxlength: 10000 },
  },
  { timestamps: true },
)

export default mongoose.model('SiteConfig', siteConfigSchema)
