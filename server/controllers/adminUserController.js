import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { isValidObjectId } from '../utils/validators.js';

export async function listUsers(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    const filter = search ? { $or: [
      { fullName: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
      { email: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
    ] } : {};
    const users = await User.find(filter).select('fullName email phone role isActive createdAt lastLoginAt').sort({ createdAt: -1 }).limit(200);
    sendSuccess(res, users);
  } catch (err) { next(err); }
}

export async function updateUserStatus(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) return sendError(res, 404, 'Không tìm thấy tài khoản');
    if (String(req.user._id) === req.params.id) return sendError(res, 400, 'Không thể tự khóa tài khoản quản trị đang đăng nhập');
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') return sendError(res, 400, 'Trạng thái tài khoản không hợp lệ');
    const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).select('fullName email phone role isActive createdAt lastLoginAt');
    if (!user) return sendError(res, 404, 'Không tìm thấy tài khoản');
    sendSuccess(res, user);
  } catch (err) { next(err); }
}
