/**
 * Điểm khởi chạy Backend Server
 * Node.js thuần (module http), không dùng Express
 */

import './config/loadEnv.js';
import http from 'node:http';
import { connectDB } from './config/db.js';
import { initCollections } from './models/index.js';
import { getAIClient, getGeminiModel } from './config/aiConfig.js';
import Router from './utils/router.js';
import { errorHandler } from './middleware/errorHandler.js';
import { registerAuthRoutes } from './routes/authRoutes.js';
import { registerBookRoutes } from './routes/bookRoutes.js';
import { registerOrderRoutes } from './routes/orderRoutes.js';
import { registerTodoRoutes } from './routes/todoRoutes.js';
import { registerChatRoutes } from './routes/chatRoutes.js';
import { registerStatsRoutes } from './routes/statsRoutes.js';
import { registerCatalogRoutes } from './routes/catalogRoutes.js';
import { registerAdminUserRoutes } from './routes/adminUserRoutes.js';
import { registerCouponRoutes } from './routes/couponRoutes.js';

/* ---------- Kiểm tra biến môi trường bắt buộc ---------- */
const REQUIRED_ENV = ['MONGO_URI', 'JWT_SECRET'];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`❌ Thiếu biến môi trường bắt buộc: ${missing.join(', ')}`);
  console.error('   Vui lòng kiểm tra file .env (xem .env.example)');
  process.exit(1);
}

const PORT = parseInt(process.env.PORT, 10) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

/* ---------- Khởi tạo router ---------- */
const router = new Router();
router.onError(errorHandler);

/* ---------- Đăng ký các nhóm route ---------- */
registerAuthRoutes(router);
registerBookRoutes(router);
registerOrderRoutes(router);
registerTodoRoutes(router);
registerChatRoutes(router);
registerStatsRoutes(router);
registerCatalogRoutes(router);
registerAdminUserRoutes(router);
registerCouponRoutes(router);

/* ---------- Kết nối DB và khởi động server ---------- */
async function startServer() {
  await connectDB();
  // Nạp đủ 12 model để MongoDB tạo collection và index ngay khi server chạy
  await initCollections();

  const server = http.createServer(router.handler(CLIENT_ORIGIN));

  server.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
    console.log(`🌐 CORS cho phép: ${CLIENT_ORIGIN}`);
    if (getAIClient()) {
      console.log(`🤖 Gemini AI: đã cấu hình (model: ${getGeminiModel()})`);
    } else {
      console.warn('⚠️ Gemini AI: chưa cấu hình GEMINI_API_KEY (đang dùng Fallback)');
    }
  });
}

startServer().catch((err) => {
  console.error('❌ Không thể khởi động server:', err.message);
  process.exit(1);
});

