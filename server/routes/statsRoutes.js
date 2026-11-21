import { getStats } from '../controllers/statsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/roleMiddleware.js';

export function registerStatsRoutes(router) {
  router.get('/api/stats/overview', protect, requireAdmin, getStats);
}
