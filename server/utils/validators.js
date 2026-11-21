/**
 * Hàm kiểm tra và chuyển đổi dữ liệu đầu vào
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Kiểm tra email hợp lệ */
export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email);
}

/** Escape ký tự đặc biệt trong chuỗi trước khi đưa vào RegExp */
export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Kiểm tra chuỗi ObjectId MongoDB hợp lệ (24 hex) */
export function isValidObjectId(id) {
  return typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id);
}

/** Parse số nguyên dương từ query string, trả defaultValue nếu không hợp lệ */
export function toPositiveInt(value, defaultValue) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : defaultValue;
}

/** Parse số không âm, trả null nếu không hợp lệ */
export function toNonNegativeNum(value) {
  if (value === undefined || value === null || value === '') return null;
  const n = parseFloat(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

