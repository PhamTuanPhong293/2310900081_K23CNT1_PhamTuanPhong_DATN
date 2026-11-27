/**
 * Kiểm tra các endpoint xác thực (Auth) trực tiếp với cơ sở dữ liệu MongoDB
 */

import 'dotenv/config';
import http from 'node:http';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Router from '../utils/router.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { registerAuthRoutes } from '../routes/authRoutes.js';
import User from '../models/User.js';

const TEST_PORT = 5001;
const adminEmail = process.env.ADMIN_EMAIL;
const adminPass = process.env.ADMIN_PASSWORD;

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
  if (!adminEmail || !adminPass) {
    throw new Error('Cần khai báo ADMIN_EMAIL và ADMIN_PASSWORD trong server/.env để chạy bài kiểm tra đăng nhập admin.');
  }
  console.log('🔄 Đang kết nối MongoDB...');
  await mongoose.connect(process.env.MONGO_URI);

  const router = new Router();
  router.onError(errorHandler);
  registerAuthRoutes(router);

  const server = http.createServer(router.handler('http://localhost:5173'));
  await new Promise((r) => server.listen(TEST_PORT, r));
  console.log(`🚀 Test server đang chạy tại cổng ${TEST_PORT}\n`);

  try {
    // 1. Đăng ký tài khoản mới thành công
    console.log('Test 1: POST /api/auth/register (hợp lệ)');
    const testEmail = `testuser_${Date.now()}@example.com`;
    const resReg = await makeRequest('POST', '/api/auth/register', {
      fullName: 'Phạm Tuấn Phong',
      email: testEmail,
      password: 'password123',
      role: 'Admin', // Phải bị bỏ qua, luôn là Customer
    });
    assert.equal(resReg.status, 201);
    assert.equal(resReg.body.success, true);
    assert.ok(resReg.body.data.token);
    assert.equal(resReg.body.data.user.role, 'Customer');
    assert.equal(resReg.body.data.user.email, testEmail);
    console.log('✅ Đăng ký thành công, role được gán mặc định là Customer\n');

    // 2. Đăng ký trùng email -> 409
    console.log('Test 2: POST /api/auth/register (trùng email)');
    const resDup = await makeRequest('POST', '/api/auth/register', {
      fullName: 'Phạm Tuấn Phong 2',
      email: testEmail,
      password: 'password123',
    });
    assert.equal(resDup.status, 409);
    assert.equal(resDup.body.success, false);
    console.log('✅ Bắt trùng email trả 409 chính xác\n');

    // 3. Đăng nhập đúng với tài khoản vừa tạo
    console.log('Test 3: POST /api/auth/login (thành công)');
    const resLogin = await makeRequest('POST', '/api/auth/login', {
      email: testEmail,
      password: 'password123',
    });
    assert.equal(resLogin.status, 200);
    assert.ok(resLogin.body.data.token);
    const userToken = resLogin.body.data.token;
    console.log('✅ Đăng nhập thành công, nhận token\n');

    // 4. Đăng nhập với tài khoản Admin khởi tạo từ seed
    console.log('Test 4: POST /api/auth/login (Admin seed)');
    const resAdminLogin = await makeRequest('POST', '/api/auth/login', {
      email: adminEmail,
      password: adminPass,
    });
    assert.equal(resAdminLogin.status, 200);
    assert.equal(resAdminLogin.body.data.user.role, 'Admin');
    console.log('✅ Đăng nhập tài khoản Admin seed chính xác\n');

    // 5. Đăng nhập sai mật khẩu -> 401 thống nhất
    console.log('Test 5: POST /api/auth/login (sai mật khẩu)');
    const resWrongPass = await makeRequest('POST', '/api/auth/login', {
      email: testEmail,
      password: 'WrongPassword999',
    });
    assert.equal(resWrongPass.status, 401);
    assert.equal(resWrongPass.body.message, 'Tài khoản hoặc mật khẩu không chính xác');
    console.log('✅ Thông báo sai mật khẩu trả 401 chuẩn xác\n');

    // 6. Đăng nhập sai email -> 401 cùng thông báo
    console.log('Test 6: POST /api/auth/login (sai email)');
    const resWrongEmail = await makeRequest('POST', '/api/auth/login', {
      email: 'nonexistent@example.com',
      password: 'password123',
    });
    assert.equal(resWrongEmail.status, 401);
    assert.equal(resWrongEmail.body.message, 'Tài khoản hoặc mật khẩu không chính xác');
    console.log('✅ Sai email trả cùng thông báo 401 bảo mật\n');

    // 7. GET /api/auth/me với token hợp lệ
    console.log('Test 7: GET /api/auth/me (có token)');
    const resMe = await makeRequest('GET', '/api/auth/me', null, {
      Authorization: `Bearer ${userToken}`,
    });
    assert.equal(resMe.status, 200);
    assert.equal(resMe.body.data.email, testEmail);
    console.log('✅ GET /me trả đúng thông tin người dùng hiện tại\n');

    // 8. GET /api/auth/me không có token -> 401
    console.log('Test 8: GET /api/auth/me (không có token)');
    const resNoToken = await makeRequest('GET', '/api/auth/me');
    assert.equal(resNoToken.status, 401);
    console.log('✅ Chặn truy cập khi thiếu token trả 401\n');

    // 9. Dọn dẹp tài khoản test
    await User.deleteOne({ email: testEmail });
    console.log('🧹 Đã dọn dẹp user test');

    console.log('🎉 TẤT CẢ CÁC KIỂM THỬ XÁC THỰC VỚI MONGODB THÀNH CÔNG 100%!');
  } finally {
    server.close();
    await mongoose.connection.close();
  }
}

run().catch((err) => {
  console.error('❌ Kiểm thử thất bại:', err);
  process.exit(1);
});

