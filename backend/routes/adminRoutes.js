import { Router } from 'express'
import {
  changePassword,
  createBlog,
  deleteBlog,
  getConfig,
  getBlog,
  getStats,
  listBlogs,
  login,
  updateBlog,
  updateConfig,
} from '../controllers/adminController.js'
import requireAdmin from '../middleware/requireAdmin.js'

const router = Router()

router.post('/login', login)
router.use(requireAdmin)
router.get('/stats', getStats)
router.get('/config', getConfig)
router.put('/config', updateConfig)
router.get('/blogs', listBlogs)
router.get('/blogs/:id', getBlog)
router.post('/blogs', createBlog)
router.put('/blogs/:id', updateBlog)
router.delete('/blogs/:id', deleteBlog)
router.put('/password', changePassword)

export default router
