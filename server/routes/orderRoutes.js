import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/roleMiddleware.js';

export function registerOrderRoutes(router) {
  // Khách hàng đặt hàng & xem lịch sử
  router.post('/api/orders', protect, createOrder);
  router.get('/api/orders/my-orders', protect, getMyOrders);

  // Quản trị viên
  router.get('/api/orders', protect, requireAdmin, getAllOrders);
  router.put('/api/orders/:id/status', protect, requireAdmin, updateOrderStatus);
}

