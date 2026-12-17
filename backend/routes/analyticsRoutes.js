import express from 'express';
import { getAnalytics, recordVisit, generateAIAudit } from '../controllers/analyticsController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, admin, getAnalytics);
router.route('/ai-audit').get(generateAIAudit);
router.post('/visit', recordVisit);

export default router;
