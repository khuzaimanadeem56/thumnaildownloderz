import jwt from 'jsonwebtoken'

export default function requireAdmin(request, response, next) {
  const token = request.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
  if (!token) {
    return response.status(401).json({ success: false, error: 'Admin authentication is required.' })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    if (typeof payload !== 'object' || payload.role !== 'admin') {
      return response.status(401).json({ success: false, error: 'Invalid admin session.' })
    }
    request.adminId = payload.sub
    return next()
  } catch {
    return response.status(401).json({ success: false, error: 'Admin session is invalid or expired.' })
  }
}
