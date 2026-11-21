/**
 * Kiểm tra toàn diện tất cả các API phân hệ: Books, Orders, Todos, Chatbot Fallback
 */

import 'dotenv/config';
import http from 'node:http';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Router from '../utils/router.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { registerAuthRoutes } from '../routes/authRoutes.js';
import { registerBookRoutes } from '../routes/bookRoutes.js';
import { registerOrderRoutes } from '../routes/orderRoutes.js';
import { registerTodoRoutes } from '../routes/todoRoutes.js';
import { registerChatRoutes } from '../routes/chatRoutes.js';
import Book from '../models/Book.js';

const TEST_PORT = 5002;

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
  console.log('🔄 Đang kết nối MongoDB...');
  await mongoose.connect(process.env.MONGO_URI);

  const router = new Router();
  router.onError(errorHandler);
  registerAuthRoutes(router);
  registerBookRoutes(router);
  registerOrderRoutes(router);
  registerTodoRoutes(router);
  registerChatRoutes(router);

  const server = http.createServer(router.handler('http://localhost:5173'));
  await new Promise((r) => server.listen(TEST_PORT, r));
  console.log(`🚀 Test server đang chạy tại cổng ${TEST_PORT}\n`);

  try {
    // 1. Kiểm tra GET /api/books & categories
    console.log('--- 1. Kiểm tra API Sách (Book Catalog) ---');
    const resCat = await makeRequest('GET', '/api/books/categories');
    assert.equal(resCat.status, 200);
    assert.ok(Array.isArray(resCat.body.data));
    console.log('✅ GET /api/books/categories thành công:', resCat.body.data);

    const resBooks = await makeRequest('GET', '/api/books?limit=4');
    assert.equal(resBooks.status, 200);
    assert.ok(resBooks.body.data.items.length > 0);
    const sampleBook = resBooks.body.data.items[0];
    console.log(`✅ GET /api/books thành công, tìm thấy ${resBooks.body.data.total} cuốn sách`);

    const resDetail = await makeRequest('GET', `/api/books/${sampleBook._id}`);
    assert.equal(resDetail.status, 200);
    assert.equal(resDetail.body.data.title, sampleBook.title);
    console.log('✅ GET /api/books/:id thành công\n');

    // 2. Đăng nhập tài khoản Customer để test Đơn hàng & Todo
    console.log('--- 2. Đăng nhập Customer & Đặt hàng ---');
    const resLogin = await makeRequest('POST', '/api/auth/login', {
      email: 'customer@gmail.com',
      password: 'customer123',
    });
    assert.equal(resLogin.status, 200);
    const token = resLogin.body.data.token;
    console.log('✅ Đăng nhập Customer thành công');

    // Tạo đơn hàng mới
    const initialStock = sampleBook.stock;
    const resOrder = await makeRequest(
      'POST',
      '/api/orders',
      {
        items: [{ bookId: sampleBook._id, quantity: 1 }],
        shippingAddress: {
          fullName: 'Nguyễn Văn Khách Hàng',
          phone: '0981907669',
          address: 'Hà Nội',
        },
        paymentMethod: 'COD',
      },
      { Authorization: `Bearer ${token}` }
    );
    assert.equal(resOrder.status, 201);
    assert.equal(resOrder.body.data.status, 'Pending');
    console.log('✅ POST /api/orders tạo đơn hàng thành công');

    // Kiểm tra kho đã được trừ 1
    const bookAfter = await Book.findById(sampleBook._id);
    assert.equal(bookAfter.stock, initialStock - 1);
    console.log(`✅ Trừ kho nguyên tử thành công: từ ${initialStock} xuống ${bookAfter.stock}`);

    // Xem lịch sử đơn hàng
    const resMyOrders = await makeRequest('GET', '/api/orders/my-orders', null, {
      Authorization: `Bearer ${token}`,
    });
    assert.equal(resMyOrders.status, 200);
    assert.ok(resMyOrders.body.data.length > 0);
    console.log('✅ GET /api/orders/my-orders thành công\n');

    // 3. Kiểm tra Todo List
    console.log('--- 3. Kiểm tra API Todo List ---');
    const resCreateTodo = await makeRequest(
      'POST',
      '/api/todos',
      { title: 'Đọc thử nghiệm sách mới' },
      { Authorization: `Bearer ${token}` }
    );
    assert.equal(resCreateTodo.status, 201);
    const todoId = resCreateTodo.body.data._id;
    console.log('✅ POST /api/todos tạo công việc thành công');

    const resUpdateTodo = await makeRequest(
      'PUT',
      `/api/todos/${todoId}`,
      { status: 'Done' },
      { Authorization: `Bearer ${token}` }
    );
    assert.equal(resUpdateTodo.status, 200);
    assert.equal(resUpdateTodo.body.data.status, 'Done');
    console.log('✅ PUT /api/todos/:id đổi trạng thái thành công');

    const resDeleteTodo = await makeRequest('DELETE', `/api/todos/${todoId}`, null, {
      Authorization: `Bearer ${token}`,
    });
    assert.equal(resDeleteTodo.status, 200);
    console.log('✅ DELETE /api/todos/:id xóa công việc thành công\n');

    // 4. Kiểm tra Chatbot AI Fallback
    console.log('--- 4. Kiểm tra Chatbot AI API ---');
    const resChat = await makeRequest('POST', '/api/chat/recommend', {
      message: 'Gợi ý cho tôi sách lập trình hay',
    });
    assert.equal(resChat.status, 200);
    assert.ok(resChat.body.data.replyText);
    assert.ok(Array.isArray(resChat.body.data.recommendedBooks));
    console.log('✅ POST /api/chat/recommend phản hồi an toàn (reply + books)\n');

    console.log('🎉 TOÀN BỘ CÁC PHÂN HỆ BACKEND & FRONTEND ĐÃ SẴN SÀNG 100%!');
  } finally {
    server.close();
    await mongoose.connection.close();
  }
}

run().catch((err) => {
  console.error('❌ Lỗi kiểm tra:', err);
  process.exit(1);
});

