/**
 * Middleware giới hạn tần suất yêu cầu theo IP (in-memory)
 * Dùng cho endpoint chatbot để chống spam
 */

import { sendError } from '../utils/http.js';

/**
 * Tạo rate limiter với cấu hình tuỳ chỉnh
 * @param {number} maxRequests — Số yêu cầu tối đa trong khoảng thời gian
 * @param {number} windowMs — Khoảng thời gian tính bằng mili-giây
 */
export function createRateLimiter(maxRequests = 20, windowMs = 60_000) {
  const hits = new Map(); // IP -> { count, resetTime }

  // Dọn dẹp các entry hết hạn mỗi phút
  setInterval(() => {
    const now = Date.now();
    for (const [ip, data] of hits) {
      if (now > data.resetTime) {
        hits.delete(ip);
      }
    }
  }, windowMs);

  return function rateLimiter(req, res, next) {
    // Lấy IP từ header (proxy) hoặc socket
    const ip =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      'unknown';

    const now = Date.now();
    let record = hits.get(ip);

    if (!record || now > record.resetTime) {
      // Tạo cửa sổ mới
      record = { count: 1, resetTime: now + windowMs };
      hits.set(ip, record);
    } else {
      record.count++;
    }

    if (record.count > maxRequests) {
      return sendError(res, 429, 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.');
    }

    next();
  };
}

