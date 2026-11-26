import { Router } from 'express'
import { getPublicBlogs, getPublicBlogBySlugOrId } from '../controllers/blogController.js'

const router = Router()

router.get('/', getPublicBlogs)
router.get('/:identifier', getPublicBlogBySlugOrId)

export default router
