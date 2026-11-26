import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Analytics from '../models/Analytics.js'
import AdminUser from '../models/AdminUser.js'
import Blog from '../models/Blog.js'
import SiteConfig from '../models/SiteConfig.js'

function getErrorStatus(error) {
  return error.code === 11000 ? 409 : 400
}

function passBlogError(error, next) {
  if (error.status) return next(error)
  if (error.code === 11000 || ['ValidationError', 'CastError'].includes(error.name)) {
    return next(Object.assign(error, { status: getErrorStatus(error) }))
  }
  return next(error)
}

function getBlogInput(body) {
  const { title, slug, excerpt = '', content, status = 'draft', category = 'YouTube Tips' } = body ?? {}
  if (
    typeof title !== 'string' ||
    !title.trim() ||
    typeof content !== 'string' ||
    !content.trim() ||
    (slug !== undefined && typeof slug !== 'string') ||
    typeof excerpt !== 'string' ||
    !['draft', 'published'].includes(status) ||
    (category !== undefined && typeof category !== 'string')
  ) {
    const error = new Error('Provide a title, content, optional slug and excerpt, and a valid draft or published status.')
    error.status = 400
    throw error
  }
  const normalizedSlug = (slug?.trim() || title.trim())
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  if (!normalizedSlug) {
    const error = new Error('The title or slug must contain letters or numbers.')
    error.status = 400
    throw error
  }
  return {
    title: title.trim(),
    slug: normalizedSlug,
    excerpt: excerpt.trim(),
    content,
    status,
    category: (category?.trim() || 'YouTube Tips').slice(0, 60),
  }
}

function validateBlogId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    const error = new Error('The blog ID is invalid.')
    error.status = 400
    throw error
  }
}

export async function login(request, response, next) {
  try {
    const { email, password } = request.body ?? {}
    if (typeof email !== 'string' || typeof password !== 'string') {
      return response.status(400).json({ success: false, error: 'Email and password are required.' })
    }
    const admin = await AdminUser.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash')
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      return response.status(401).json({ success: false, error: 'Invalid email or password.' })
    }
    const token = jwt.sign(
      { role: 'admin' },
      process.env.JWT_SECRET,
      { subject: admin.id, expiresIn: '8h' },
    )
    return response.json({ success: true, token, email: admin.email })
  } catch (error) {
    return next(error)
  }
}

export async function getStats(_request, response, next) {
  try {
    const [downloads, visits, searches, today, blogs, publishedBlogs, recentAnalytics] =
      await Promise.all([
        Analytics.aggregate([{ $group: { _id: null, total: { $sum: '$downloads' } } }]),
        Analytics.aggregate([{ $group: { _id: null, total: { $sum: '$visits' } } }]),
        Analytics.aggregate([{ $group: { _id: null, total: { $sum: '$searches' } } }]),
        Analytics.findOne({ date: new Date().toISOString().slice(0, 10) }).select('visits searches downloads'),
        Blog.countDocuments(),
        Blog.countDocuments({ status: 'published' }),
        Analytics.find().sort({ date: -1 }).limit(7).select('date visits searches downloads').lean(),
      ])
    return response.json({
      success: true,
      stats: {
        totalDownloads: downloads[0]?.total ?? 0,
        totalVisits: visits[0]?.total ?? 0,
        totalBlogs: blogs,
        publishedBlogs,
        totalSearches: searches[0]?.total ?? 0,
        visitsToday: today?.visits ?? 0,
        searchesToday: today?.searches ?? 0,
        downloadsToday: today?.downloads ?? 0,
        daily: recentAnalytics.reverse().map((day) => ({
          date: day.date,
          visits: day.visits ?? 0,
          searches: day.searches ?? 0,
          downloads: day.downloads ?? 0,
        })),
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function getConfig(_request, response, next) {
  try {
    const config = await SiteConfig.findOneAndUpdate(
      { key: 'global' },
      { $setOnInsert: { key: 'global' } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean()
    return response.json({ success: true, config })
  } catch (error) {
    return next(error)
  }
}

export async function updateConfig(request, response, next) {
  try {
    const { announcement, seo, adsenseCode } = request.body ?? {}
    if (
      !announcement ||
      typeof announcement.enabled !== 'boolean' ||
      typeof announcement.text !== 'string' ||
      announcement.text.length > 300 ||
      !seo ||
      !['title', 'description', 'keywords'].every((key) => typeof seo[key] === 'string') ||
      seo.title.length > 120 ||
      seo.description.length > 320 ||
      seo.keywords.length > 500 ||
      (adsenseCode !== undefined && typeof adsenseCode === 'string' && adsenseCode.length > 10000) ||
      (adsenseCode !== undefined && typeof adsenseCode !== 'string')
    ) {
      return response.status(400).json({ success: false, error: 'The site settings payload is invalid.' })
    }
    const config = await SiteConfig.findOneAndUpdate(
      { key: 'global' },
      {
        $set: {
          announcement,
          seo,
          adsenseCode: adsenseCode ?? '',
        },
        $setOnInsert: { key: 'global' },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    )
    return response.json({ success: true, config })
  } catch (error) {
    return next(error.name === 'ValidationError' ? Object.assign(error, { status: 400 }) : error)
  }
}

export async function listBlogs(_request, response, next) {
  try {
    const blogs = await Blog.find().sort({ updatedAt: -1 }).lean()
    return response.json({ success: true, blogs })
  } catch (error) {
    return next(error)
  }
}

export async function getBlog(request, response, next) {
  try {
    validateBlogId(request.params.id)
    const blog = await Blog.findById(request.params.id).lean()
    if (!blog) return response.status(404).json({ success: false, error: 'Blog not found.' })
    return response.json({ success: true, blog })
  } catch (error) {
    return next(error)
  }
}

export async function createBlog(request, response, next) {
  try {
    const blog = await Blog.create(getBlogInput(request.body))
    return response.status(201).json({ success: true, blog })
  } catch (error) {
    return passBlogError(error, next)
  }
}

export async function updateBlog(request, response, next) {
  try {
    validateBlogId(request.params.id)
    const blog = await Blog.findByIdAndUpdate(request.params.id, getBlogInput(request.body), {
      new: true,
      runValidators: true,
    })
    if (!blog) return response.status(404).json({ success: false, error: 'Blog not found.' })
    return response.json({ success: true, blog })
  } catch (error) {
    return passBlogError(error, next)
  }
}

export async function deleteBlog(request, response, next) {
  try {
    validateBlogId(request.params.id)
    const blog = await Blog.findByIdAndDelete(request.params.id)
    if (!blog) return response.status(404).json({ success: false, error: 'Blog not found.' })
    return response.status(204).end()
  } catch (error) {
    return passBlogError(error, next)
  }
}

export async function changePassword(request, response, next) {
  try {
    const { currentPassword, newPassword } = request.body ?? {}
    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      newPassword.length < 12
    ) {
      return response.status(400).json({
        success: false,
        error: 'Enter your current password and a new password with at least 12 characters.',
      })
    }
    const admin = await AdminUser.findById(request.adminId).select('+passwordHash')
    if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
      return response.status(401).json({ success: false, error: 'Current password is incorrect.' })
    }
    admin.passwordHash = await bcrypt.hash(newPassword, 12)
    await admin.save()
    return response.json({ success: true })
  } catch (error) {
    return next(error)
  }
}
