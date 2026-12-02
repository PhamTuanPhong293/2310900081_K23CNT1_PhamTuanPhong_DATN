import { api } from './api.js';

export const bookService = {
  // Lấy danh sách sách có phân trang và bộ lọc
  async getBooks(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.category) query.append('category', params.category);
    if (params.seriesTitle) query.append('seriesTitle', params.seriesTitle);
    if (params.minPrice) query.append('minPrice', params.minPrice);
    if (params.maxPrice) query.append('maxPrice', params.maxPrice);
    if (params.featured) query.append('featured', params.featured);
    if (params.discounted) query.append('discounted', params.discounted);
    if (params.sort) query.append('sort', params.sort);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);

    const qs = query.toString();
    return await api.get(`/api/books${qs ? `?${qs}` : ''}`);
  },

  // Lấy danh sách thể loại sách hiện có
  async getCategories() {
    return await api.get('/api/books/categories');
  },

  // Lấy chi tiết sách theo ID
  async getBookById(id) {
    return await api.get(`/api/books/${id}`);
  },

  // Thêm sách mới (Admin)
  async createBook(bookData) {
    return await api.post('/api/books', bookData);
  },

  // Cập nhật thông tin sách (Admin)
  async updateBook(id, bookData) {
    return await api.put(`/api/books/${id}`, bookData);
  },

  // Xóa sách (Admin)
  async deleteBook(id) {
    return await api.delete(`/api/books/${id}`);
  },

  // Lấy danh sách đánh giá của sách
  async getBookReviews(id) {
    return await api.get(`/api/books/${id}/reviews`);
  },

  // Gửi đánh giá cho sách (cần đăng nhập)
  async addBookReview(id, reviewData) {
    return await api.post(`/api/books/${id}/reviews`, reviewData);
  },
};

