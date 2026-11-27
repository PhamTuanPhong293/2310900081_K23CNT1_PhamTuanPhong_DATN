/**
 * Self-contained Test cho Stats Endpoint (GET /api/stats/overview)
 */

import 'dotenv/config';
import http from 'node:http';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Router from '../utils/router.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { registerAuthRoutes } from '../routes/authRoutes.js';
import { registerStatsRoutes } from '../routes/statsRoutes.js';

const TEST_PORT = 5003;
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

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
  if (!adminEmail || !adminPassword) {
    throw new Error('Cần khai báo ADMIN_EMAIL và ADMIN_PASSWORD trong server/.env để chạy bài kiểm tra thống kê.');
  }
  console.log('🚀 Khởi động Server thử nghiệm Stats Endpoint...');
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookstore_db';
  await mongoose.connect(MONGO_URI);

  const router = new Router();
  router.onError(errorHandler);
  registerAuthRoutes(router);
  registerStatsRoutes(router);

  const server = http.createServer(router.handler('http://localhost:5173'));
  await new Promise((resolve) => server.listen(TEST_PORT, resolve));
  console.log(`✅ Server test đang chạy tại port ${TEST_PORT}`);

  try {
    // 1. Đăng nhập Admin
    const adminLogin = await makeRequest('POST', '/api/auth/login', {
      email: adminEmail,
      password: adminPassword,
    });
    assert.equal(adminLogin.status, 200, 'Admin đăng nhập phải trả về HTTP 200');
    const adminToken = adminLogin.body.data.token;
    console.log('✅ 1. Đăng nhập Admin thành công');

    // 2. Đăng nhập Customer
    const customerLogin = await makeRequest('POST', '/api/auth/login', {
      email: 'customer@gmail.com',
      password: 'customer123',
    });
    assert.equal(customerLogin.status, 200, 'Customer đăng nhập phải trả về HTTP 200');
    const customerToken = customerLogin.body.data.token;
    console.log('✅ 2. Đăng nhập Customer thành công');

    // 3. Truy cập không có Token -> Phải trả về 401
    const noAuth = await makeRequest('GET', '/api/stats/overview');
    assert.equal(noAuth.status, 401, 'Không có token phải trả về HTTP 401');
    console.log('✅ 3. Chặn không có Token thành công (401)');

    // 4. Truy cập với quyền Customer -> Phải trả về 403 Forbidden
    const customerReq = await makeRequest('GET', '/api/stats/overview', null, {
      Authorization: `Bearer ${customerToken}`,
    });
    assert.equal(customerReq.status, 403, 'Customer không được phép xem thống kê (403)');
    console.log('✅ 4. Chặn Customer xem thống kê thành công (403 Forbidden)');

    // 5. Truy cập với quyền Admin -> HTTP 200 và cấu trúc dữ liệu đầy đủ
    const adminReq = await makeRequest('GET', '/api/stats/overview', null, {
      Authorization: `Bearer ${adminToken}`,
    });
    assert.equal(adminReq.status, 200, 'Admin phải xem được thống kê (HTTP 200)');
    assert.equal(adminReq.body.success, true);

    const d = adminReq.body.data;
    assert.ok(d.revenue, 'Phải có trường revenue');
    assert.ok(typeof d.revenue.thisMonth === 'number', 'revenue.thisMonth phải là number');
    assert.ok(typeof d.revenue.lastMonth === 'number', 'revenue.lastMonth phải là number');
    assert.ok(typeof d.revenue.changePercent === 'number', 'revenue.changePercent phải là number');

    assert.ok(d.orders, 'Phải có trường orders');
    assert.ok(typeof d.orders.total === 'number', 'orders.total phải là number');
    assert.ok(d.orders.byStatus.Pending >= 0, 'byStatus.Pending hợp lệ');
    assert.ok(d.orders.byStatus.Processing >= 0, 'byStatus.Processing hợp lệ');
    assert.ok(d.orders.byStatus.Delivered >= 0, 'byStatus.Delivered hợp lệ');
    assert.ok(d.orders.byStatus.Cancelled >= 0, 'byStatus.Cancelled hợp lệ');

    assert.ok(typeof d.totalBooks === 'number' && d.totalBooks > 0, 'totalBooks hợp lệ');
    assert.ok(typeof d.totalUsers === 'number', 'totalUsers hợp lệ');

    assert.ok(Array.isArray(d.topSellingBooks), 'topSellingBooks phải là Array');
    assert.ok(d.topSellingBooks.length > 0, 'Phải có top selling books');
    console.log(`   🏆 Top sách bán chạy nhất: "${d.topSellingBooks[0].title}" (Đã bán: ${d.topSellingBooks[0].soldCount})`);

    assert.ok(Array.isArray(d.lowStockBooks), 'lowStockBooks phải là Array');
    console.log(`   ⚠️ Số sách sắp hết hàng (<=10): ${d.lowStockBooks.length}`);
    if (d.lowStockBooks.length > 0) {
      console.log(`      * "${d.lowStockBooks[0].title}" (Còn lại: ${d.lowStockBooks[0].stock} cuốn)`);
    }

    assert.ok(Array.isArray(d.revenueByMonth), 'revenueByMonth phải là Array');
    assert.equal(d.revenueByMonth.length, 6, 'revenueByMonth phải có đúng 6 tháng');
    console.log(`   📈 Doanh thu 6 tháng gần nhất:`);
    d.revenueByMonth.forEach((m) => {
      console.log(`      ${m.label}: ${m.revenue.toLocaleString()} VND (${m.orders} đơn)`);
    });

    console.log('\n🎉 TOÀN BỘ CÁC CHỨC NĂNG VÀ BẢO MẬT API THỐNG KÊ ĐỀU ĐẠT CHUẨN 100%!');
  } finally {
    server.close();
    await mongoose.connection.close();
  }
}

run().catch((err) => {
  console.error('❌ Lỗi kiểm thử:', err);
  process.exit(1);
});
