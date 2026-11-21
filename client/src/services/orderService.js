import { api } from './api.js';

export const orderService = {
  // Tạo đơn hàng mới
  async createOrder({ items, shippingAddress, paymentMethod }) {
    return await api.post('/api/orders', { items, shippingAddress, paymentMethod });
  },

  // Lấy lịch sử đơn hàng của người dùng hiện tại
  async getMyOrders() {
    return await api.get('/api/orders/my-orders');
  },

  // Quản lý toàn bộ đơn hàng (Admin)
  async getAllOrders(params = {}) {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    const qs = query.toString();
    return await api.get(`/api/orders${qs ? `?${qs}` : ''}`);
  },

  // Cập nhật trạng thái đơn hàng (Admin)
  async updateStatus(orderId, status) {
    return await api.put(`/api/orders/${orderId}/status`, { status });
  },
};

