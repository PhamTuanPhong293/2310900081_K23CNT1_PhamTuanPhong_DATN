import { createHash, randomBytes } from 'node:crypto';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { isValidEmail } from '../utils/validators.js';
import { sendPasswordResetEmail, isEmailConfigured } from '../services/emailService.js';

const hashResetToken = (token) => createHash('sha256').update(token).digest('hex');

/** POST /api/auth/register — Đăng ký tài khoản mới */
export async function register(req, res, next) {
  try {
    const { fullName, email, password } = req.body;

    // Kiểm tra đầu vào
    if (!fullName || typeof fullName !== 'string' || !fullName.trim()) {
      return sendError(res, 400, 'Họ tên là bắt buộc');
    }
    if (!isValidEmail(email)) {
      return sendError(res, 400, 'Email không hợp lệ');
    }
    if (!password || typeof password !== 'string' || password.length < 8) {
      return sendError(res, 400, 'Mật khẩu phải có ít nhất 8 ký tự');
    }

    // Kiểm tra email trùng
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return sendError(res, 409, 'Email đã được sử dụng');
    }

    // Tạo user — luôn gán role Customer, bỏ qua role từ client
    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'Customer',
    });

    const token = generateToken(user);

    sendSuccess(
      res,
      {
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          avatarUrl: user.avatarUrl || '',
        },
      },
      201
    );
  } catch (err) {
    next(err);
  }
}

/** POST /api/auth/login — Đăng nhập */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, 'Vui lòng nhập email và mật khẩu');
    }

    // Tìm user kèm password (select: false nên cần +password)
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select('+password +tokenVersion');

    // Thông báo chung cho cả sai email lẫn sai mật khẩu
    if (!user || !(await user.comparePassword(password))) {
      return sendError(res, 401, 'Tài khoản hoặc mật khẩu không chính xác');
    }
    if (!user.isActive) return sendError(res, 403, 'Tài khoản hiện đang bị khóa');

    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user);

    sendSuccess(res, {
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl || '',
      },
    });
  } catch (err) {
    next(err);
  }
}

/** POST /api/auth/forgot-password — gửi liên kết đổi mật khẩu qua email */
export async function forgotPassword(req, res, next) {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.toLowerCase().trim() : '';
    if (!isValidEmail(email)) return sendError(res, 400, 'Vui lòng nhập địa chỉ email hợp lệ');
    if (!isEmailConfigured()) return sendError(res, 503, 'Chức năng email chưa được cấu hình. Vui lòng liên hệ quản trị viên.');

    const user = await User.findOne({ email });
    if (user) {
      const resetToken = randomBytes(32).toString('hex');
      user.resetPasswordToken = hashResetToken(resetToken);
      user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();

      try {
        await sendPasswordResetEmail({
          email: user.email,
          fullName: user.fullName,
          token: resetToken,
        });
      } catch (mailError) {
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
        throw mailError;
      }
    }

    // Không tiết lộ email có tài khoản hay không.
    sendSuccess(res, { message: 'Nếu email có tài khoản, hướng dẫn đặt lại mật khẩu sẽ được gửi tới hộp thư.' });
  } catch (err) {
    next(err);
  }
}

/** POST /api/auth/reset-password — đổi mật khẩu với token một lần */
export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    if (typeof token !== 'string' || token.length !== 64) return sendError(res, 400, 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');
    if (typeof password !== 'string' || password.length < 8) return sendError(res, 400, 'Mật khẩu mới phải có ít nhất 8 ký tự');

    const user = await User.findOne({
      resetPasswordToken: hashResetToken(token),
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!user) return sendError(res, 400, 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    sendSuccess(res, { message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.' });
  } catch (err) {
    next(err);
  }
}

/** GET /api/auth/me — Lấy thông tin tài khoản đang đăng nhập */
export async function getMe(req, res, next) {
  try {
    sendSuccess(res, {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      role: req.user.role,
      phone: req.user.phone,
      avatarUrl: req.user.avatarUrl || '',
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { fullName, phone, avatarUrl } = req.body;
    if (!fullName || typeof fullName !== 'string' || !fullName.trim()) return sendError(res, 400, 'Họ tên không được để trống');
    if (phone !== undefined && typeof phone !== 'string') return sendError(res, 400, 'Số điện thoại không hợp lệ');
    if (avatarUrl !== undefined && typeof avatarUrl !== 'string') return sendError(res, 400, 'Ảnh đại diện không hợp lệ');
    if (avatarUrl && (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(avatarUrl) || avatarUrl.length > 5 * 1024 * 1024)) {
      return sendError(res, 400, 'Ảnh đại diện phải là JPEG, PNG hoặc WebP và không vượt quá 5 MB');
    }
    req.user.fullName = fullName.trim();
    req.user.phone = String(phone || '').trim();
    if (avatarUrl !== undefined) req.user.avatarUrl = avatarUrl;
    await req.user.save();
    sendSuccess(res, { id: req.user._id, fullName: req.user.fullName, email: req.user.email, role: req.user.role, phone: req.user.phone, avatarUrl: req.user.avatarUrl || '' });
  } catch (err) { next(err); }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (typeof currentPassword !== 'string' || !currentPassword) return sendError(res, 400, 'Vui lòng nhập mật khẩu hiện tại');
    if (typeof newPassword !== 'string' || newPassword.length < 8) return sendError(res, 400, 'Mật khẩu mới phải có ít nhất 8 ký tự');

    const user = await User.findById(req.user._id).select('+password +tokenVersion');
    if (!user || !(await user.comparePassword(currentPassword))) return sendError(res, 400, 'Mật khẩu hiện tại không chính xác');
    if (await user.comparePassword(newPassword)) return sendError(res, 400, 'Mật khẩu mới phải khác mật khẩu hiện tại');

    user.password = newPassword;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const token = generateToken(user);
    sendSuccess(res, {
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatarUrl: user.avatarUrl || '',
      },
    });
  } catch (err) { next(err); }
}

