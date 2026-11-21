/**
 * Test Endpoint Chatbot với 3 câu hỏi Demo:
 * 1. "Gợi ý sách lập trình web dưới 200k"
 * 2. "Cuốn nào còn nhiều hàng nhất?"
 * 3. "Mình mới học Python, nên đọc gì trước?"
 */

import 'dotenv/config';
import http from 'node:http';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Router from '../utils/router.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { registerChatRoutes } from '../routes/chatRoutes.js';

const TEST_PORT = 5005;

function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const reqHeaders = { 'Content-Type': 'application/json' };
    if (data) {
      reqHeaders['Content-Length'] = Buffer.byteLength(data);
    }

    const req = http.request(
      {
        hostname: 'localhost',
        port: TEST_PORT,
        path,
        method,
        headers: reqHeaders,
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(raw);
          } catch {
            parsed = raw;
          }
          resolve({ status: res.statusCode, body: parsed });
        });
      }
    );

    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function run() {
  console.log('--- Kiểm thử 3 câu hỏi Demo cho Trợ lý AI Chatbot ---');
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookstore_db';
  await mongoose.connect(MONGO_URI);

  const router = new Router();
  router.onError(errorHandler);
  registerChatRoutes(router);

  const server = http.createServer(router.handler('http://localhost:5173'));
  await new Promise((resolve) => server.listen(TEST_PORT, resolve));
  console.log(`✅ Server test chatbot đang chạy tại port ${TEST_PORT}`);

  try {
    // 1. "Gợi ý sách lập trình web dưới 200k"
    console.log('\n[Câu hỏi 1]: "Gợi ý sách lập trình web dưới 200k"');
    const q1 = await makeRequest('POST', '/api/chat/recommend', {
      message: 'Gợi ý sách lập trình web dưới 200k',
    });
    assert.equal(q1.status, 200);
    assert.equal(q1.body.success, true);
    console.log(`🤖 Phản hồi: ${q1.body.data.replyText}`);
    console.log(`📚 Sách gợi ý (${q1.body.data.recommendedBooks?.length}):`);
    q1.body.data.recommendedBooks?.forEach((b) => {
      console.log(`   - ${b.title} | Giá: ${b.price?.toLocaleString()}đ (Tồn kho: ${b.stock})`);
      assert.ok(b.price <= 200000, 'Giá sách phải <= 200.000đ');
    });

    // 2. "Cuốn nào còn nhiều hàng nhất?"
    console.log('\n[Câu hỏi 2]: "Cuốn nào còn nhiều hàng nhất?"');
    const q2 = await makeRequest('POST', '/api/chat/recommend', {
      message: 'Cuốn nào còn nhiều hàng nhất?',
    });
    assert.equal(q2.status, 200);
    assert.equal(q2.body.success, true);
    console.log(`🤖 Phản hồi: ${q2.body.data.replyText}`);
    console.log(`📚 Sách có tồn kho cao nhất (${q2.body.data.recommendedBooks?.length}):`);
    q2.body.data.recommendedBooks?.forEach((b) => {
      console.log(`   - ${b.title} (Tồn kho: ${b.stock} cuốn)`);
    });
    assert.ok(q2.body.data.recommendedBooks?.length > 0);

    // 3. "Mình mới học Python, nên đọc gì trước?"
    console.log('\n[Câu hỏi 3]: "Mình mới học Python, nên đọc gì trước?"');
    const q3 = await makeRequest('POST', '/api/chat/recommend', {
      message: 'Mình mới học Python, nên đọc gì trước?',
    });
    assert.equal(q3.status, 200);
    assert.equal(q3.body.success, true);
    console.log(`🤖 Phản hồi: ${q3.body.data.replyText}`);
    console.log(`📚 Sách Python (${q3.body.data.recommendedBooks?.length}):`);
    q3.body.data.recommendedBooks?.forEach((b) => {
      console.log(`   - ${b.title} | Giá: ${b.price?.toLocaleString()}đ`);
      assert.ok(b.title.includes('Python') || b.description?.includes('Python'));
    });
    assert.ok(q3.body.data.recommendedBooks?.length > 0);

    console.log('\n🎉 TOÀN BỘ 3 CÂU HỎI DEMO TRỢ LÝ AI CHATBOT ĐỀU TRẢ VỀ CHÍNH XÁC 100%!');
  } finally {
    server.close();
    await mongoose.connection.close();
  }
}

run().catch((err) => {
  console.error('❌ Lỗi chạy test:', err);
  process.exit(1);
});
