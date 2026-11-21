import { sendError } from '../utils/http.js';

/**
 * Error handler tập trung — đăng ký qua router.onError()
 * Xử lý các loại lỗi Mongoose và lỗi nghiệp vụ, không tiết lộ chi tiết nội bộ.
 */
export function errorHandler(err, req, res) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Lỗi máy chủ nội bộ';

  // Lỗi validation Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join('. ');
  }

  // Lỗi trùng key unique (ví dụ email)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue).join(', ');
    message = `Giá trị ${field} đã tồn tại trong hệ thống`;
  }

  // Lỗi cast ObjectId không hợp lệ
  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Không tìm thấy tài nguyên yêu cầu';
  }

  // Không tiết lộ stack trace hay chi tiết lỗi 500
  if (statusCode === 500) {
    console.error('❌ Server Error:', err);
    message = 'Lỗi máy chủ nội bộ';
  }

  sendError(res, statusCode, message);
}

