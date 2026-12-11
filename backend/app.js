import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { connectDB, isDatabaseConnected } from './config/db.js'
import ensureDatabase from './middleware/ensureDatabase.js'
import SiteConfig from './models/SiteConfig.js'
import adminRoutes from './routes/adminRoutes.js'
import analyticsRoutes from './routes/analyticsRoutes.js'
import blogRoutes from './routes/blogRoutes.js'
import thumbnailRoutes from './routes/thumbnailRoutes.js'

dotenv.config()

const app = express()
app.set('trust proxy', 1)

app.use((_request, response, next) => {
  response.setHeader('X-Frame-Options', 'SAMEORIGIN')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  return next()
})

function normalizeOrigin(value) {
  if (typeof value !== 'string') return ''
  return value.trim().replace(/\/+$/, '').toLowerCase()
}

function getConfiguredOrigins() {
  const origins = new Set()
  const rawList = [process.env.CLIENT_ORIGIN, process.env.CLIENT_URL]
    .filter(Boolean)
    .join(',')

  for (const entry of rawList.split(',')) {
    const normalized = normalizeOrigin(entry)
    if (normalized) origins.add(normalized)
  }

  // Automatically allow Vercel deployment hostnames when running on Vercel
  for (const vercelHost of [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]) {
    if (!vercelHost) continue
    const trimmed = vercelHost.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '')
    if (trimmed) origins.add(`https://${trimmed.toLowerCase()}`)
  }

  // Keep local Vite dev origins permitted in non-production environments
  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:5173')
    origins.add('http://127.0.0.1:5173')
    origins.add('http://localhost:4173')
    origins.add('http://127.0.0.1:4173')
  }

  return origins
}

function isSameOriginRequest(origin, request) {
  try {
    const originHost = new URL(origin).host.toLowerCase()
    const requestHost = (
      request.get('x-forwarded-host') ||
      request.get('host') ||
      ''
    )
      .split(',')[0]
      .trim()
      .toLowerCase()
    return Boolean(requestHost && originHost === requestHost)
  } catch {
    return false
  }
}

app.use(
  cors((request, callback) => {
    const origin = request.get('origin')

    // Non-browser / same-origin requests without an Origin header are allowed
    if (!origin) {
      return callback(null, { origin: true })
    }

    // Same-domain requests (e.g., frontend & API on the same Vercel deployment or custom domain)
    if (isSameOriginRequest(origin, request)) {
      return callback(null, { origin: true })
    }

    const allowedOrigins = getConfiguredOrigins()
    if (allowedOrigins.has(normalizeOrigin(origin))) {
      return callback(null, { origin: true })
    }

    const corsError = new Error(`CORS blocked: Origin ${origin} is not permitted.`)
    corsError.status = 403
    return callback(corsError)
  }),
)

app.use(express.json({ limit: '120kb' }))

// Lightweight health endpoint (reports live API & DB readiness without crashing)
app.get('/api/health', async (_request, response) => {
  let database = isDatabaseConnected() ? 'connected' : 'disconnected'
  if (database !== 'connected' && process.env.MONGODB_URI) {
    try {
      await connectDB()
      database = 'connected'
    } catch {
      database = 'unavailable'
    }
  }
  return response.json({
    success: true,
    message: 'Thumbnail service is running.',
    database,
  })
})

// Thumbnail lookup records daily analytics when DB is available; image proxy needs no DB
app.post('/api/thumbnails', async (_request, _response, next) => {
  try {
    await connectDB()
  } catch (error) {
    console.warn('Database unavailable during thumbnail search:', error.message)
  }
  return next()
})
app.use('/api/thumbnails', thumbnailRoutes)

// Database-backed routes await a cached MongoDB Atlas connection before executing
app.use('/api/admin', ensureDatabase, adminRoutes)
app.use('/api/analytics', ensureDatabase, analyticsRoutes)
app.use('/api/blogs', ensureDatabase, blogRoutes)

app.get('/api/site-config', ensureDatabase, async (_request, response, next) => {
  try {
    const config = await SiteConfig.findOne({ key: 'global' })
      .select('announcement seo')
      .lean()
    return response.json({
      success: true,
      config: config ?? {
        announcement: { enabled: false, text: '' },
        seo: { title: '', description: '', keywords: '' },
      },
    })
  } catch (error) {
    return next(error)
  }
})

// Unknown /api/* routes return structured JSON 404
app.use('/api', (_request, response) => {
  return response.status(404).json({
    success: false,
    error: 'API route not found.',
  })
})

// Consistent JSON error handler (never leaks secrets or raw stack traces)
app.use((error, _request, response, _next) => {
  if (error?.type === 'entity.parse.failed') {
    return response.status(400).json({
      success: false,
      error: 'Invalid JSON request body.',
    })
  }

  const status = Number.isInteger(error?.status) ? error.status : 500
  if (status >= 500) {
    console.error('Server error:', error?.message || error)
  }

  return response.status(status).json({
    success: false,
    error:
      status < 500 || status === 503
        ? error.message || 'The request could not be completed.'
        : 'An unexpected server error occurred.',
  })
})

export default app
