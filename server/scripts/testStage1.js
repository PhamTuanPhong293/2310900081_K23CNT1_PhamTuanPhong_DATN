/**
 * Script kiểm tra tự động Giai đoạn 1 (Nền backend, Router, Models, Auth logic)
 */

import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import Router from '../utils/router.js';
import { parseBody, sendSuccess, sendError } from '../utils/http.js';
import { isValidEmail, escapeRegex, isValidObjectId, toPositiveInt, toNonNegativeNum } from '../utils/validators.js';
import { generateToken } from '../utils/generateToken.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Book from '../models/Book.js';
import Order from '../models/Order.js';
import Todo from '../models/Todo.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';
import { requireAdmin } from '../middleware/roleMiddleware.js';

process.env.JWT_SECRET = 'test_jwt_secret_key_1234567890';
process.env.JWT_EXPIRES_IN = '1h';

async function runTests() {
  console.log('🧪 Bắt đầu kiểm tra Giai đoạn 1 & Các Mô hình Cơ sở dữ liệu...\n');

  // 1. Kiểm tra Validators
  console.log('--- 1. Kiểm tra Validators & Utils ---');
  assert.equal(isValidEmail('test@example.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidObjectId('507f1f77bcf86cd799439011'), true);
  assert.equal(isValidObjectId('invalid-id'), false);
  assert.equal(escapeRegex('book (2026) [vol. 1] + 10$'), 'book \\(2026\\) \\[vol\\. 1\\] \\+ 10\\$');
  assert.equal(toPositiveInt('5', 1), 5);
  assert.equal(toPositiveInt('-2', 1), 1);
  assert.equal(toNonNegativeNum('0'), 0);
  assert.equal(toNonNegativeNum('-5'), null);
  console.log('✅ Validators passed');

  // 2. Kiểm tra JWT Token Generation
  console.log('--- 2. Kiểm tra JWT Token ---');
  const dummyUser = { _id: '507f1f77bcf86cd799439011', role: 'Customer' };
  const token = generateToken(dummyUser);
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  assert.equal(decoded.id, dummyUser._id);
  assert.equal(decoded.role, dummyUser.role);
  console.log('✅ JWT Token generation passed');

  // 3. Kiểm tra User Model & Bcrypt Hashing
  console.log('--- 3. Kiểm tra User Model Logic ---');
  const rawPassword = 'SecurePassword123';
  const hashedPassword = await bcrypt.hash(rawPassword, 12);
  const isMatch = await bcrypt.compare(rawPassword, hashedPassword);
  assert.equal(isMatch, true);
  const isWrong = await bcrypt.compare('WrongPass', hashedPassword);
  assert.equal(isWrong, false);
  console.log('✅ Bcrypt hashing passed');

  // 4. Kiểm tra Router tự viết
  console.log('--- 4. Kiểm tra Router tự viết ---');
  const router = new Router();
  let called = false;
  let paramsCaptured = null;

  router.get('/api/books/:id', (req, res) => {
    called = true;
    paramsCaptured = req.params;
    res.end('OK');
  });

  // Mock req, res
  const mockReq = new EventEmitter();
  mockReq.method = 'GET';
  mockReq.url = '/api/books/64b1f28e8f?query=science';
  mockReq.headers = { host: 'localhost:5000' };

  let responseData = '';
  const mockRes = {
    setHeader: () => {},
    writeHead: () => {},
    end: (d) => { responseData = d; },
  };

  const handler = router.handler('http://localhost:5173');
  await handler(mockReq, mockRes);

  assert.equal(called, true);
  assert.equal(paramsCaptured?.id, '64b1f28e8f');
  assert.equal(mockReq.query?.query, 'science');
  console.log('✅ Router params & query handling passed');

  // 5. Kiểm tra Role Middleware
  console.log('--- 5. Kiểm tra Role Middleware ---');
  let adminNextCalled = false;
  let adminForbidden = false;

  const mockResForbidden = {
    writeHead: (code) => { if (code === 403) adminForbidden = true; },
    end: () => {},
  };

  requireAdmin({ user: { role: 'Customer' } }, mockResForbidden, () => { adminNextCalled = true; });
  assert.equal(adminForbidden, true);
  assert.equal(adminNextCalled, false);

  requireAdmin({ user: { role: 'Admin' } }, mockResForbidden, () => { adminNextCalled = true; });
  assert.equal(adminNextCalled, true);
  console.log('✅ Role middleware passed');

  // 6. Kiểm tra Rate Limiter
  console.log('--- 6. Kiểm tra Rate Limiter ---');
  const limiter = createRateLimiter(2, 60000);
  const reqIp = { headers: {}, socket: { remoteAddress: '192.168.1.100' } };
  let countPassed = 0;
  let isRateLimited = false;
  const mockResLimit = {
    writeHead: (code) => { if (code === 429) isRateLimited = true; },
    end: () => {},
  };

  limiter(reqIp, mockResLimit, () => countPassed++); // 1
  limiter(reqIp, mockResLimit, () => countPassed++); // 2
  limiter(reqIp, mockResLimit, () => countPassed++); // 3 -> 429
  assert.equal(countPassed, 2);
  assert.equal(isRateLimited, true);
  console.log('✅ Rate limiter passed');

  // 7. Kiểm tra 4 Mongoose Schemas (users, books, orders, todos)
  console.log('--- 7. Kiểm tra Mongoose Models Schema ---');
  assert.ok(User.schema.paths.fullName, 'User must have fullName');
  assert.ok(User.schema.paths.email, 'User must have email');
  assert.ok(User.schema.paths.password, 'User must have password');
  assert.ok(User.schema.paths.role, 'User must have role');

  assert.ok(Book.schema.paths.title, 'Book must have title');
  assert.ok(Book.schema.paths.author, 'Book must have author');
  assert.ok(Book.schema.paths.category, 'Book must have category');
  assert.ok(Book.schema.paths.price, 'Book must have price');
  assert.ok(Book.schema.paths.stock, 'Book must have stock');
  assert.ok(Book.schema.paths.description, 'Book must have description');
  assert.ok(Book.schema.paths.imageUrl, 'Book must have imageUrl');
  assert.ok(Book.schema.paths.isFeatured, 'Book must have isFeatured');

  assert.ok(Order.schema.paths.userId, 'Order must have userId');
  assert.ok(Order.schema.paths.items, 'Order must have items');
  assert.ok(Order.schema.paths.totalAmount, 'Order must have totalAmount');
  assert.ok(Order.schema.paths['shippingAddress.fullName'], 'Order must have shippingAddress.fullName');
  assert.ok(Order.schema.paths['shippingAddress.phone'], 'Order must have shippingAddress.phone');
  assert.ok(Order.schema.paths['shippingAddress.address'], 'Order must have shippingAddress.address');
  assert.ok(Order.schema.paths.paymentMethod, 'Order must have paymentMethod');
  assert.ok(Order.schema.paths.status, 'Order must have status');

  assert.ok(Todo.schema.paths.userId, 'Todo must have userId');
  assert.ok(Todo.schema.paths.title, 'Todo must have title');
  assert.ok(Todo.schema.paths.status, 'Todo must have status');
  console.log('✅ Cả 4 Mongoose models (User, Book, Order, Todo) đã được định nghĩa đầy đủ và chính xác!');

  console.log('\n🎉 TOÀN BỘ CÁC BƯỚC KIỂM TRA GIAI ĐOẠN 1 ĐÃ HOÀN TẤT THÀNH CÔNG!');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('❌ Kiểm tra thất bại:', err);
  process.exit(1);
});

