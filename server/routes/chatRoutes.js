import { recommendBooks } from '../controllers/chatController.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';

export function registerChatRoutes(router) {
  // Giới hạn 20 yêu cầu / phút theo IP để chống spam Gemini API
  const chatLimiter = createRateLimiter(20, 60000);

  router.post('/api/chat/recommend', chatLimiter, recommendBooks);
}

