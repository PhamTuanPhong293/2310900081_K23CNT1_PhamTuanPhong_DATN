/**
 * Database Seeder Script
 * Xóa dữ liệu cũ và tạo dữ liệu mẫu cho toàn bộ 12 collection:
 * users, addresses, categories, authors, books, carts, wishlists,
 * reviews, coupons, orders, payments, todos.
 *
 * Chạy: npm run seed
 * Cần các biến môi trường: MONGO_URI (không bắt buộc), ADMIN_EMAIL, ADMIN_PASSWORD
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import { models, initCollections } from '../models/index.js';
import { buildSeedData } from './seedData.js';

const { User, Address, Category, Author, Book, Cart, Wishlist, Review, Coupon, Order, Payment, Todo } = models;

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookstore_db';

async function seedDatabase() {
  if (process.env.NODE_ENV === 'production') {
    console.error('❌ Không chạy seed ở môi trường production vì script này xóa toàn bộ dữ liệu.');
    process.exit(1);
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    console.error('❌ Thiếu ADMIN_EMAIL hoặc ADMIN_PASSWORD trong file .env (xem .env.example).');
    process.exit(1);
  }

  console.log('🔄 Đang kết nối tới cơ sở dữ liệu MongoDB...');
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`✅ Kết nối MongoDB thành công: ${mongoose.connection.host} / ${mongoose.connection.name}`);

    // 1. Dọn dữ liệu cũ
    console.log('🧹 Đang làm sạch dữ liệu cũ trong tất cả collection...');
    await mongoose.connection.collection('books').dropIndexes().catch(() => {});
    await Promise.all(Object.values(models).map((Model) => Model.deleteMany({})));

    // 2. Tạo collection và index cho toàn bộ model
    await initCollections();

    // 3. Dựng và chèn dữ liệu theo thứ tự phụ thuộc (dùng create để chạy hook: băm mật khẩu, sinh slug)
    const data = buildSeedData({ adminEmail, adminPassword });

    await User.create(data.users);
    console.log(`✅ users: ${data.users.length} (Admin: ${adminEmail}; khách hàng mẫu mật khẩu: customer123)`);
    await Category.create(data.categories);
    await Author.create(data.authors);
    await Book.create(data.books);
    await Address.create(data.addresses);
    await Cart.create(data.carts);
    await Wishlist.create(data.wishlists);
    await Coupon.create(data.coupons);
    await Order.create(data.orders);
    await Payment.create(data.payments);
    await Review.create(data.reviews);
    await Todo.create(data.todos);

    // 4. Tổng kết số bản ghi từng collection
    console.log('\n📊 Số bản ghi theo collection:');
    for (const Model of Object.values(models)) {
      const count = await Model.countDocuments();
      console.log(`   ${Model.collection.name.padEnd(12)} ${count}`);
    }

    console.log('\n🎉 KHỞI TẠO DỮ LIỆU SEED HOÀN TẤT!');
  } catch (error) {
    console.error('❌ Lỗi khi khởi tạo Seed Data:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Đã ngắt kết nối an toàn với MongoDB.');
  }
}

seedDatabase();
