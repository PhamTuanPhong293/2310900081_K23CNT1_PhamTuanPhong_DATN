import { api } from './api.js';

export const todoService = {
  // Lấy danh sách công việc của người dùng hiện tại
  async getTodos() {
    return await api.get('/api/todos');
  },

  // Tạo công việc mới kèm ngày giờ đến hạn, tên sách và mức độ ưu tiên
  async createTodo(title, dueDate = null, bookTitle = '', priority = 'Medium') {
    return await api.post('/api/todos', { title, dueDate, bookTitle, priority });
  },

  // AI tự động sinh lộ trình đọc sách
  async generateAIRoadmap(bookTitle, days = 7) {
    return await api.post('/api/todos/ai-roadmap', { bookTitle, days });
  },

  // Cập nhật công việc (tiêu đề và/hoặc trạng thái)
  async updateTodo(id, data) {
    return await api.put(`/api/todos/${id}`, data);
  },

  // Xóa công việc
  async deleteTodo(id) {
    return await api.delete(`/api/todos/${id}`);
  },
};

