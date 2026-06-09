import { Router } from 'express';
import { asyncHandler } from '../middleware/errors.js';
import { requireAuth } from '../middleware/auth.js';
import { buildDashboard, buildAchievements } from '../services/analytics.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const data = await buildDashboard(req.user.id);
    res.json(data);
  })
);

router.get(
  '/conquistas',
  asyncHandler(async (req, res) => {
    const data = await buildAchievements(req.user.id);
    res.json(data);
  })
);

export default router;
