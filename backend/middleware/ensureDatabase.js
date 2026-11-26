import { connectDB } from '../config/db.js'

export default async function ensureDatabase(_request, _response, next) {
  try {
    await connectDB()
    return next()
  } catch (error) {
    return next(error)
  }
}
