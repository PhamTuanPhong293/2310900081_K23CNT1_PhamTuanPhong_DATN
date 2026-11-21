import { sendError } from '../utils/http.js';

/**
 * Middleware kiểm tra quyền Admin
 * Phải đặt sau authMiddleware (protect) trong chuỗi middleware
 */
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'Admin') {
    sendError(res, 403, 'Bạn không có quyền thực hiện thao tác này');
    return;
  }
  next();
}

