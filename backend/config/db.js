import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import AdminUser from '../models/AdminUser.js'
import Blog from '../models/Blog.js'
import SiteConfig from '../models/SiteConfig.js'

const INITIAL_BLOGS = [
  {
    title: 'How to Design High-CTR YouTube Thumbnails: Proven Tactics',
    slug: 'high-ctr-youtube-thumbnails-tactics',
    category: 'Growth & Strategy',
    excerpt:
      'Learn the exact color theory, composition balance, and emotional facial expressions used by top creators to double click-through rates.',
    content: `Thumbnails are the single most decisive factor determining whether a viewer clicks your video or scrolls right past it. In this guide, we dive into actionable design principles backed by YouTube algorithm studies.

### 1. The Rule of Thirds & Visual Focal Point
Keep your primary subject (a face, product, or central element) within the left or center two-thirds of the frame. The bottom-right corner is reserved for YouTube's duration timestamp badge, so never place crucial visual details or text there.

### 2. High Contrast & Complementary Colors
Mobile screens represent over 70% of YouTube views. To stand out against dark mode and light mode backgrounds, use high-contrast color pairings such as vibrant yellows on deep navy blues, or radiant cyan accents on dark violet.

### 3. Clear, Readable Typography
If you include text, limit it to 2 to 4 punchy words that tease or create an information gap rather than repeating the video title verbatim. Use bold, sans-serif typefaces with subtle drop shadows or stroke outlines to ensure readability at thumbnail scale.

### 4. Consistent Branding
Top channels maintain a signature visual style—whether that is consistent typography, lighting presets, or color grading. Consistency builds instant recognition in recommended feeds.`,
    status: 'published',
  },
  {
    title: 'YouTube Thumbnail Dimensions, Aspect Ratios & Safe Zones (2026)',
    slug: 'youtube-thumbnail-dimensions-safe-zones-2026',
    category: 'Specs & Guidelines',
    excerpt:
      'Everything you need to know about 1280x720 resolutions, 16:9 aspect ratios, file size restrictions, and mobile safe zones.',
    content: `Getting your thumbnail technical specifications right prevents YouTube from downscaling, stretching, or adding black bars to your artwork.

### Recommended Dimensions
- **Ideal Resolution:** 1280 × 720 pixels
- **Minimum Width:** 640 pixels
- **Aspect Ratio:** 16:9
- **Max File Size:** 2 MB (for standard uploads)
- **Supported Formats:** JPG, PNG, WEBP, and GIF

### Safe Zones & Overlay Warnings
Always account for YouTube's interface overlays:
1. **Timestamp Badge:** Sits at the bottom-right corner across desktop and mobile. Keep this area clear.
2. **Watch Later / Queue Buttons:** Hover icons on desktop in the top-right corner.
3. **Channel Badge / Title Overlays:** On certain mobile surfaces and shorts previews, bottom margins can get trimmed.

Using our built-in Thumbly exporter lets you preview and save thumbnails in exact 1280x720, 480x360, and custom formats effortlessly.`,
    status: 'published',
  },
  {
    title: 'JPG vs PNG vs WEBP: Which Thumbnail Format Should You Use?',
    slug: 'jpg-vs-png-vs-webp-thumbnail-format-guide',
    category: 'Tech & Optimization',
    excerpt:
      'Compare image compression, sharpness, and loading speeds across the three most popular web image formats.',
    content: `Choosing the right image format ensures your thumbnails look razor-sharp without exceeding upload limits or causing browser rendering delays.

### JPG (JPEG)
JPG is the industry standard for photographic content. It offers high visual fidelity with efficient lossy compression, making it ideal for thumbnails featuring realistic portraits, scenery, and complex gradients.

### PNG
PNG provides lossless compression and pristine crispness for illustrations, vector icons, and bold typography. However, PNG files can easily exceed YouTube's 2 MB upload threshold if complex photographic textures are used.

### WEBP
WEBP is Google's modern image format offering 25-35% smaller file sizes than JPG with comparable visual quality. It is widely supported across all modern browsers and ideal for lightning-fast web delivery.

Thumbly gives you one-click conversion between JPG, PNG, and WEBP directly in your browser.`,
    status: 'published',
  },
]

const GLOBAL_CACHE_KEY = '__thumblyMongooseCache__'

function getCache() {
  if (!globalThis[GLOBAL_CACHE_KEY]) {
    globalThis[GLOBAL_CACHE_KEY] = {
      conn: null,
      connectPromise: null,
      bootstrapDone: false,
      bootstrapPromise: null,
    }
  }
  return globalThis[GLOBAL_CACHE_KEY]
}

async function runOneTimeBootstrap() {
  const cache = getCache()
  if (cache.bootstrapDone) return
  if (cache.bootstrapPromise) return cache.bootstrapPromise

  cache.bootstrapPromise = (async () => {
    await Promise.all([SiteConfig.init(), AdminUser.init()])

    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
    if (ADMIN_EMAIL && ADMIN_PASSWORD) {
      if (ADMIN_PASSWORD.length < 12) {
        console.warn('ADMIN_PASSWORD must contain at least 12 characters; skipping initial admin provisioning.')
      } else {
        const email = ADMIN_EMAIL.trim().toLowerCase()
        const existingAdmin = await AdminUser.findOne({ email }).select('_id').lean()
        if (!existingAdmin) {
          await AdminUser.create({
            email,
            passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
          })
          console.log('Provisioned initial admin account.')
        }
      }
    }

    const existingBlogsCount = await Blog.countDocuments()
    if (existingBlogsCount === 0) {
      await Blog.create(INITIAL_BLOGS)
      console.log('Seeded initial published articles for Thumbly Blog.')
    } else {
      const blogsWithTypo = await Blog.find({ content: /Time Timestamp Badge/ })
      for (const blog of blogsWithTypo) {
        blog.content = blog.content.replaceAll('Time Timestamp Badge', 'Timestamp Badge')
        await blog.save()
      }
    }

    cache.bootstrapDone = true
  })().catch((error) => {
    cache.bootstrapPromise = null
    throw error
  })

  return cache.bootstrapPromise
}

export async function connectDB() {
  const cache = getCache()

  if (cache.conn && mongoose.connection.readyState === 1) {
    await runOneTimeBootstrap()
    return cache.conn
  }

  const uri = process.env.MONGODB_URI?.trim()
  if (!uri) {
    console.error('MONGODB_URI environment variable is not configured.')
    const error = new Error('Database service is temporarily unavailable.')
    error.status = 503
    throw error
  }

  if (!cache.connectPromise) {
    mongoose.set('bufferCommands', false)
    cache.connectPromise = mongoose
      .connect(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 20000,
      })
      .then((instance) => {
        cache.conn = instance
        return instance
      })
      .catch((error) => {
        cache.conn = null
        cache.connectPromise = null
        throw error
      })
  }

  try {
    const connection = await cache.connectPromise
    await runOneTimeBootstrap()
    return connection
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    const dbError = new Error('Database service is temporarily unavailable.')
    dbError.status = 503
    dbError.cause = error
    throw dbError
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1
}
