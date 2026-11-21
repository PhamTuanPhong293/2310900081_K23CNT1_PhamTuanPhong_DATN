import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { isValidEmail } from '../utils/validators.js';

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
    }).select('+password');

    // Thông báo chung cho cả sai email lẫn sai mật khẩu
    if (!user || !(await user.comparePassword(password))) {
      return sendError(res, 401, 'Tài khoản hoặc mật khẩu không chính xác');
    }

    const token = generateToken(user);

    sendSuccess(res, {
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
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
    });
  } catch (err) {
    next(err);
  }
}

