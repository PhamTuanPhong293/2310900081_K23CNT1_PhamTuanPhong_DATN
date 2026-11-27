import jwt from 'jsonwebtoken';

/**
 * Tạo JWT chứa id và role của người dùng
 */
export function generateToken(user) {
  const payload = { id: user._id, role: user.role, tokenVersion: user.tokenVersion || 0 };
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
}

