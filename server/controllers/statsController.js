import Order from '../models/Order.js';
import Book from '../models/Book.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/http.js';

/**
 * GET /api/stats/overview
 * Trả về tổng quan thống kê cho Admin Dashboard
 */
export async function getStats(req, res, next) {
  try {
    const now = new Date();

    // Mốc đầu tháng hiện tại và tháng trước
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    // ─── 1. Doanh thu tháng này & tháng trước (chỉ đơn Delivered) ───────────
    const [revenueThisMonthAgg, revenueLastMonthAgg] = await Promise.all([
      Order.aggregate([
        {
          $match: {
            status: 'Delivered',
            createdAt: { $gte: startOfThisMonth },
          },
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        {
          $match: {
            status: 'Delivered',
            createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
          },
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    ]);

    const revenueThisMonth = revenueThisMonthAgg[0]?.total ?? 0;
    const revenueLastMonth = revenueLastMonthAgg[0]?.total ?? 0;

    // % thay đổi so tháng trước
    let revenueChangePercent = 0;
    if (revenueLastMonth > 0) {
      revenueChangePercent = Math.round(
        ((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100
      );
    } else if (revenueThisMonth > 0) {
      revenueChangePercent = 100;
    }

    // ─── 2. Thống kê đơn hàng theo trạng thái ──────────────────────────────
    const orderStatusAgg = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const orderByStatus = { Pending: 0, Processing: 0, Delivered: 0, Cancelled: 0 };
    let totalOrders = 0;
    for (const row of orderStatusAgg) {
      if (row._id in orderByStatus) {
        orderByStatus[row._id] = row.count;
        totalOrders += row.count;
      }
    }

    // ─── 3. Tổng số sách & người dùng ──────────────────────────────────────
    const [totalBooks, totalUsers] = await Promise.all([
      Book.countDocuments({ isActive: { $ne: false } }),
      User.countDocuments({ role: { $ne: 'Admin' } }),
    ]);

    // ─── 4. Top 5 sách bán chạy nhất ───────────────────────────────────────
    const topSellingBooks = await Book.find({ soldCount: { $gt: 0 } })
      .sort({ soldCount: -1 })
      .limit(5)
      .select('title author imageUrl price soldCount stock category');

    // ─── 5. Sách sắp hết hàng (tồn kho ≤ 10) ──────────────────────────────
    const lowStockBooks = await Book.find({
      stock: { $lte: 10 },
      isActive: { $ne: false },
    })
      .sort({ stock: 1 })
      .limit(10)
      .select('title stock category imageUrl author');

    // ─── 6. Doanh thu 6 tháng gần nhất ─────────────────────────────────────
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const revenueByMonthAgg = await Order.aggregate([
      {
        $match: {
          status: 'Delivered',
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Điền đủ 6 tháng (kể cả tháng chưa có đơn hàng)
    const monthNames = ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'];
    const revenueByMonth = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = d.getMonth() + 1; // 1-indexed
      const found = revenueByMonthAgg.find(
        (r) => r._id.year === year && r._id.month === month
      );
      revenueByMonth.push({
        label: `${monthNames[month - 1]}/${year}`,
        month,
        year,
        revenue: found?.revenue ?? 0,
        orders: found?.orders ?? 0,
      });
    }

    // ─── Tổng hợp trả về ────────────────────────────────────────────────────
    sendSuccess(res, {
      revenue: {
        thisMonth: revenueThisMonth,
        lastMonth: revenueLastMonth,
        changePercent: revenueChangePercent,
      },
      orders: {
        total: totalOrders,
        byStatus: orderByStatus,
      },
      totalBooks,
      totalUsers,
      topSellingBooks,
      lowStockBooks,
      revenueByMonth,
    });
  } catch (err) {
    next(err);
  }
}
