import { listUsers, updateUserStatus } from '../controllers/adminUserController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/roleMiddleware.js';

export function registerAdminUserRoutes(router) {
  router.get('/api/admin/users', protect, requireAdmin, listUsers);
  router.put('/api/admin/users/:id/status', protect, requireAdmin, updateUserStatus);
}
