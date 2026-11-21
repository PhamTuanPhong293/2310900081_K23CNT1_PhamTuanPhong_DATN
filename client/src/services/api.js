/**
 * Native Fetch API Wrapper
 * Tự động gắn token, xử lý phản hồi chuẩn { success, data } / { success, message },
 * và tự động đăng xuất khi gặp lỗi 401.
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const config = {
    ...options,
    headers,
  };

  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    config.body = JSON.stringify(options.body);
  }

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, config);
    let payload;
    try {
      payload = await res.json();
    } catch {
      payload = { success: false, message: 'Lỗi định dạng phản hồi từ máy chủ' };
    }

    // Xử lý khi token hết hạn hoặc chưa đăng nhập
    if (res.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Không reload nếu đang ở trang login / register
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login?expired=1';
      }
      throw new Error(payload.message || 'Phiên đăng nhập đã hết hạn');
    }

    if (!res.ok || payload.success === false) {
      throw new Error(payload.message || `Lỗi HTTP ${res.status}`);
    }

    return payload.data;
  } catch (err) {
    throw err;
  }
}

export const api = {
  get: (endpoint, options) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options) => request(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options) => request(endpoint, { ...options, method: 'PUT', body }),
  delete: (endpoint, options) => request(endpoint, { ...options, method: 'DELETE' }),
};

export default api;

