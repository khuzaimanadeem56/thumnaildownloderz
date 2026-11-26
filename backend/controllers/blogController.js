import Blog from '../models/Blog.js'

export async function getPublicBlogs(_request, response, next) {
  try {
    const blogs = await Blog.find({ status: 'published' })
      .select('title slug excerpt content category status createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean()

    return response.json({
      success: true,
      count: blogs.length,
      blogs,
    })
  } catch (error) {
    return next(error)
  }
}

export async function getPublicBlogBySlugOrId(request, response, next) {
  try {
    const { identifier } = request.params
    if (!identifier || typeof identifier !== 'string') {
      return response.status(400).json({ success: false, error: 'A blog identifier is required.' })
    }

    const trimmed = identifier.trim()
    const isObjectId = /^[a-f\d]{24}$/i.test(trimmed)

    const query = {
      status: 'published',
      $or: isObjectId ? [{ _id: trimmed }, { slug: trimmed.toLowerCase() }] : [{ slug: trimmed.toLowerCase() }],
    }

    const blog = await Blog.findOne(query).lean()

    if (!blog) {
      return response.status(404).json({
        success: false,
        error: 'Article not found.',
      })
    }

    return response.json({
      success: true,
      blog,
    })
  } catch (error) {
    return next(error)
  }
}
