import { Router } from 'express'
import { recordDownload, recordVisit } from '../controllers/analyticsController.js'

const router = Router()

router.post('/visit', recordVisit)
router.post('/download', recordDownload)

export default router
