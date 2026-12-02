import { register, login, forgotPassword, resetPassword, getMe, updateProfile, changePassword } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';

/** Đăng ký các route xác thực vào router */
export function registerAuthRoutes(router) {
  const forgotPasswordLimiter = createRateLimiter(5, 15 * 60 * 1000);
  const resetPasswordLimiter = createRateLimiter(10, 15 * 60 * 1000);

  router.post('/api/auth/register', register);
  router.post('/api/auth/login', login);
  router.post('/api/auth/forgot-password', forgotPasswordLimiter, forgotPassword);
  router.post('/api/auth/reset-password', resetPasswordLimiter, resetPassword);
  router.get('/api/auth/me', protect, getMe);
  router.put('/api/auth/me', protect, updateProfile);
  router.put('/api/auth/change-password', protect, changePassword);
}

