/**
 * Test Endpoint Reviews:
 * GET /api/books/:id/reviews
 * POST /api/books/:id/reviews (authenticated)
 */

import 'dotenv/config';
import http from 'node:http';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Router from '../utils/router.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { registerAuthRoutes } from '../routes/authRoutes.js';
import { registerBookRoutes } from '../routes/bookRoutes.js';
import Book from '../models/Book.js';

const TEST_PORT = 5004;

function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...headers,
    };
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
  console.log('--- Kiểm tra Phân hệ Đánh giá & Giới hạn Số lượng Sách ---');
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookstore_db';
  await mongoose.connect(MONGO_URI);

  const router = new Router();
  router.onError(errorHandler);
  registerAuthRoutes(router);
  registerBookRoutes(router);

  const server = http.createServer(router.handler('http://localhost:5173'));
  await new Promise((resolve) => server.listen(TEST_PORT, resolve));
  console.log(`✅ Server test chạy tại port ${TEST_PORT}`);

  try {
    // Lấy 1 cuốn sách bất kỳ từ DB
    const book = await Book.findOne();
    assert.ok(book, 'Phải có ít nhất 1 cuốn sách trong DB');
    const bookId = book._id.toString();

    // 1. GET /api/books/:id/reviews công khai
    const getRes = await makeRequest('GET', `/api/books/${bookId}/reviews`);
    assert.equal(getRes.status, 200, 'GET reviews phải trả về HTTP 200');
    assert.equal(getRes.body.success, true);
    assert.ok(Array.isArray(getRes.body.data), 'Dữ liệu trả về phải là mảng');
    console.log(`✅ 1. GET /api/books/:id/reviews thành công (${getRes.body.data.length} đánh giá)`);

    // 2. POST /api/books/:id/reviews không có token -> Phải chặn 401
    const unauthRes = await makeRequest('POST', `/api/books/${bookId}/reviews`, {
      rating: 5,
      comment: 'Sách rất hay',
    });
    assert.equal(unauthRes.status, 401, 'Không có token phải trả về HTTP 401');
    console.log('✅ 2. Bảo mật: Chặn gửi đánh giá khi chưa đăng nhập (401)');

    // 3. Đăng nhập Customer
    const loginRes = await makeRequest('POST', '/api/auth/login', {
      email: 'customer@gmail.com',
      password: 'customer123',
    });
    assert.equal(loginRes.status, 200);
    const token = loginRes.body.data.token;
    console.log('✅ 3. Đăng nhập Customer lấy JWT token thành công');

    // 4. POST /api/books/:id/reviews với sao không hợp lệ (ví dụ: 6 sao) -> Phải chặn 400
    const invalidRatingRes = await makeRequest(
      'POST',
      `/api/books/${bookId}/reviews`,
      { rating: 6, comment: 'Quá hay' },
      { Authorization: `Bearer ${token}` }
    );
    assert.equal(invalidRatingRes.status, 400, 'Sao ngoài khoảng 1-5 phải trả về HTTP 400');
    console.log('✅ 4. Validation: Chặn số sao không hợp lệ (HTTP 400)');

    // 5. POST /api/books/:id/reviews hợp lệ -> HTTP 201
    const validReviewRes = await makeRequest(
      'POST',
      `/api/books/${bookId}/reviews`,
      { rating: 5, comment: 'Đánh giá thử nghiệm tự động từ script test! Cuốn sách rất bổ ích.' },
      { Authorization: `Bearer ${token}` }
    );
    assert.equal(validReviewRes.status, 201, 'Gửi đánh giá thành công trả về HTTP 201');
    assert.equal(validReviewRes.body.success, true);
    assert.equal(validReviewRes.body.data.rating, 5);
    console.log('✅ 5. POST /api/books/:id/reviews thành công (HTTP 201)');

    // 6. Kiểm tra lại thông tin cuốn sách xem ratingAvg và ratingCount đã được cập nhật chưa
    const updatedBook = await Book.findById(bookId);
    assert.ok(updatedBook.ratingCount >= 1, 'ratingCount phải được cập nhật');
    assert.ok(updatedBook.ratingAvg >= 1, 'ratingAvg phải được cập nhật');
    console.log(`✅ 6. Cập nhật thống kê rating cho Book: ${updatedBook.ratingAvg}★ (${updatedBook.ratingCount} lượt đánh giá)`);

    console.log('\n🎉 TOÀN BỘ KIỂM THỬ ĐÁNH GIÁ (REVIEWS) HOÀN TẤT THÀNH CÔNG 100%!');
  } finally {
    server.close();
    await mongoose.connection.close();
  }
}

run().catch((err) => {
  console.error('❌ Lỗi chạy test:', err);
  process.exit(1);
});
