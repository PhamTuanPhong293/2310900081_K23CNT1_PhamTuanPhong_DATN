import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendError } from '../utils/http.js';

/**
 * Middleware xác thực JWT — gắn req.user nếu token hợp lệ
 */
export async function protect(req, res, next) {
  try {
    // Lấy token từ header Authorization: Bearer <token>
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      sendError(res, 401, 'Vui lòng đăng nhập để truy cập');
      return;
    }

    const token = authHeader.split(' ')[1];

    // Xác thực token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      sendError(res, 401, 'Token không hợp lệ hoặc đã hết hạn');
      return;
    }

    // Tìm user trong DB (không lấy password)
    const user = await User.findById(decoded.id);
    if (!user) {
      sendError(res, 401, 'Tài khoản không tồn tại');
      return;
    }

    req.user = user;
    await next();
  } catch (err) {
    next(err);
  }
}

