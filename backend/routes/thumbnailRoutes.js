import { Router } from 'express'
import { getThumbnailImage, getThumbnails } from '../controllers/thumbnailController.js'

const router = Router()

router.get('/image/:videoId/:filename', getThumbnailImage)
router.post('/', (request, response) => getThumbnails(request, response))

export default router
