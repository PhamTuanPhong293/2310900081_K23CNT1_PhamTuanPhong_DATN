import { api } from './api.js';

export const authService = {
  // Đăng ký tài khoản mới
  async register(fullName, email, password) {
    const data = await api.post('/api/auth/register', { fullName, email, password });
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },

  // Đăng nhập
  async login(email, password) {
    const data = await api.post('/api/auth/login', { email, password });
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },

  // Lấy thông tin tài khoản hiện tại
  async getMe() {
    return await api.get('/api/auth/me');
  },

  // Đăng xuất (xóa token và thông tin lưu trữ phía client)
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

