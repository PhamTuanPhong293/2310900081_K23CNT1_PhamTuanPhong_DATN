import { api } from './api.js';

export const chatService = {
  // Gửi câu hỏi đến Chatbot AI tư vấn sách
  async getRecommendation(message, history = []) {
    return await api.post('/api/chat/recommend', { message, history });
  },
};

