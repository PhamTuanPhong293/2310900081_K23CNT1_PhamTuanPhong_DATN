import { register, login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

/** Đăng ký các route xác thực vào router */
export function registerAuthRoutes(router) {
  router.post('/api/auth/register', register);
  router.post('/api/auth/login', login);
  router.get('/api/auth/me', protect, getMe);
}

