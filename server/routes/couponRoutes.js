import { listCoupons, listAvailableCoupons, createCoupon, updateCoupon, validateCoupon } from '../controllers/couponController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/roleMiddleware.js';

export function registerCouponRoutes(router) {
  router.post('/api/coupons/validate', protect, validateCoupon);
  router.get('/api/coupons/available', listAvailableCoupons);
  router.get('/api/coupons', protect, requireAdmin, listCoupons);
  router.post('/api/coupons', protect, requireAdmin, createCoupon);
  router.put('/api/coupons/:id', protect, requireAdmin, updateCoupon);
}
