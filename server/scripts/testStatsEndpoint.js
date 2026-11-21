/**
 * Test Endpoint Thống kê: GET /api/stats/overview (Admin only)
 */

import http from 'node:http';

const BASE_URL = 'http://localhost:5000';

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request(
      `${BASE_URL}${path}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
        },
      },
      (res) => {
        let text = '';
        res.on('data', (c) => (text += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(text) });
          } catch {
            resolve({ status: res.statusCode, raw: text });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path, token) {
  return new Promise((resolve, reject) => {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      `${BASE_URL}${path}`,
      { method: 'GET', headers },
      (res) => {
        let text = '';
        res.on('data', (c) => (text += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(text) });
          } catch {
            resolve({ status: res.statusCode, raw: text });
          }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  console.log('--- Kiểm tra API Thống kê (Stats Overview) ---');

  // 1. Đăng nhập Admin
  const adminRes = await post('/api/auth/login', {
    email: 'phongpham293@gmail.com',
    password: '@Trang1882006',
  });

  if (!adminRes.body?.data?.token) {
    console.error('❌ Đăng nhập Admin thất bại:', adminRes.body);
    process.exit(1);
  }
  const token = adminRes.body.data.token;
  console.log('✅ Đăng nhập Admin thành công!');

  // 2. Thử truy cập không token
  const noAuthRes = await get('/api/stats/overview');
  if (noAuthRes.status === 401) {
    console.log('✅ Bảo mật: Chặn 401 khi không có token');
  } else {
    console.error('❌ Thất bại: Không chặn request thiếu token', noAuthRes);
    process.exit(1);
  }

  // 3. Gọi với Admin token
  const statsRes = await get('/api/stats/overview', token);
  if (statsRes.status !== 200 || !statsRes.body?.success) {
    console.error('❌ Lỗi lấy thống kê:', statsRes);
    process.exit(1);
  }

  const d = statsRes.body.data;
  console.log('✅ GET /api/stats/overview thành công (HTTP 200)!');
  console.log(`   - Doanh thu tháng này: ${d.revenue?.thisMonth?.toLocaleString()} VND`);
  console.log(`   - Tăng trưởng: ${d.revenue?.changePercent}%`);
  console.log(`   - Tổng đơn hàng: ${d.orders?.total} (Pending: ${d.orders?.byStatus?.Pending}, Processing: ${d.orders?.byStatus?.Processing}, Delivered: ${d.orders?.byStatus?.Delivered}, Cancelled: ${d.orders?.byStatus?.Cancelled})`);
  console.log(`   - Tổng số sách trong kho: ${d.totalBooks}`);
  console.log(`   - Tổng khách hàng: ${d.totalUsers}`);
  console.log(`   - Top sách bán chạy: ${d.topSellingBooks?.length} đầu sách`);
  d.topSellingBooks?.forEach((b, i) => {
    console.log(`     ${i + 1}. ${b.title} (Đã bán: ${b.soldCount})`);
  });
  console.log(`   - Sách sắp hết hàng (<=10): ${d.lowStockBooks?.length} đầu sách`);
  d.lowStockBooks?.forEach((b) => {
    console.log(`     * ${b.title} (Còn: ${b.stock} cuốn)`);
  });
  console.log(`   - Doanh thu 6 tháng gần nhất: ${d.revenueByMonth?.length} tháng`);
  d.revenueByMonth?.forEach((m) => {
    console.log(`     ${m.label}: ${m.revenue?.toLocaleString()} VND (${m.orders} đơn)`);
  });

  console.log('\n🎉 TOÀN BỘ KIỂM THỬ THỐNG KÊ (STATS API) HOÀN TẤT THÀNH CÔNG 100%!');
}

run().catch((err) => {
  console.error('❌ Lỗi chạy test:', err);
  process.exit(1);
});
