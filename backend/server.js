import dotenv from 'dotenv'
import mongoose from 'mongoose'
import app from './app.js'
import { connectDB } from './config/db.js'

dotenv.config({ path: new URL('./.env', import.meta.url) })
dotenv.config()

const port = Number(process.env.PORT) || 5000

async function startServer() {
  const { MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (!MONGODB_URI || !JWT_SECRET || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error(
      'MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, and ADMIN_PASSWORD must be configured.',
    )
  }
  if (JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters.')
  }
  if (ADMIN_PASSWORD.length < 12) {
    throw new Error('ADMIN_PASSWORD must contain at least 12 characters.')
  }

  await connectDB()

  app.listen(port, () => {
    console.log(`Thumbnail API listening on port ${port}`)
  })
}

startServer().catch(async (error) => {
  console.error('Could not start Thumbnail API:', error.message)
  await mongoose.disconnect().catch(() => {})
  process.exitCode = 1
})
