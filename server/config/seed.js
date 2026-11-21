/**
 * Database Seeder Script
 * Khởi tạo dữ liệu mẫu cho hệ thống: Admin, Customer và danh mục sách đa thể loại
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Book from '../models/Book.js';
import Order from '../models/Order.js';
import Todo from '../models/Todo.js';
import Review from '../models/Review.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookstore_db';

// Danh sách sách mẫu chuẩn đề cương (đa thể loại: Lập trình, Văn học, Kinh tế, Kỹ năng)
const SAMPLE_BOOKS = [
  // 1. Thể loại: Lập trình
  {
    title: 'Lập Trình Web với React.js và Node.js Toàn Tập',
    author: 'Nguyễn Văn Hùng',
    category: 'Lập trình',
    price: 189000,
    stock: 45,
    soldCount: 142,
    description: 'Cẩm nang toàn diện về xây dựng ứng dụng web hiện đại từ giao diện ReactJS, Single Page Application đến hệ thống RESTful API bất đồng bộ với Node.js và MongoDB.',
    imageUrl: '/images/books/react-nodejs.jpg',
    isFeatured: true,
  },
  {
    title: 'Python Cơ Bản Dành Cho Phân Tích Dữ Liệu và AI',
    author: 'Trần Minh Đức',
    category: 'Lập trình',
    price: 165000,
    stock: 30,
    soldCount: 88,
    description: 'Khám phá cú pháp Python hiện đại, ứng dụng thư viện NumPy, Pandas và làm quen với nền tảng trí tuệ nhân tạo (AI/Machine Learning).',
    imageUrl: '/images/books/python-ai.jpg',
    isFeatured: true,
  },
  {
    title: 'Cấu Trúc Dữ Liệu và Giải Thuật Thực Chiến',
    author: 'Lê Thanh Tùng',
    category: 'Lập trình',
    price: 215000,
    stock: 3, // Sắp hết hàng
    soldCount: 54,
    description: 'Tổng hợp các giải thuật tìm kiếm, sắp xếp kinh điển, cấu trúc cây, đồ thị và kỹ năng tối ưu độ phức tạp thuật toán O(n) trong phỏng vấn kỹ thuật.',
    imageUrl: '/images/books/dsa.png',
    isFeatured: false,
  },

  // 2. Thể loại: Văn học
  {
    title: 'Nhà Giả Kim',
    author: 'Paulo Coelho',
    category: 'Văn học',
    price: 79000,
    stock: 80,
    soldCount: 210,
    description: 'Tiểu thuyết kinh điển truyền cảm hứng sâu sắc về hành trình theo đuổi ước mơ và lắng nghe tiếng nói của trái tim qua chuyến phiêu lưu của chàng chăn cừu Santiago.',
    imageUrl: '/images/books/nha-gia-kim.jpg',
    isFeatured: true,
  },
  {
    title: 'Hoàng Tử Bé',
    author: 'Antoine de Saint-Exupéry',
    category: 'Văn học',
    price: 68000,
    stock: 60,
    soldCount: 95,
    description: 'Một tác phẩm văn học bất hủ giàu chất thơ và triết lý nhân sinh về tình bạn, tình yêu cùng cái nhìn trong trẻo về thế giới người lớn.',
    imageUrl: '/images/books/hoang-tu-be.jpg',
    isFeatured: false,
  },
  {
    title: 'Dế Mèn Phiêu Lưu Ký',
    author: 'Tô Hoài',
    category: 'Văn học',
    price: 55000,
    stock: 90,
    soldCount: 76,
    description: 'Tác phẩm văn học thiếu nhi Việt Nam xuất sắc nhất mọi thời đại, kể về bài học trưởng thành và lý tưởng hòa bình của chú Dế Mèn.',
    imageUrl: '/images/books/de-men.jpg',
    isFeatured: false,
  },

  // 3. Thể loại: Kinh tế
  {
    title: 'Khởi Nghiệp Tinh Gọn (The Lean Startup)',
    author: 'Eric Ries',
    category: 'Kinh tế',
    price: 145000,
    stock: 4, // Sắp hết hàng
    soldCount: 65,
    description: 'Mô hình phát triển sản phẩm đột phá thông qua chu trình Xây dựng - Đo lường - Học hỏi giúp các công ty khởi nghiệp tiết kiệm tối đa nguồn lực.',
    imageUrl: '/images/books/khoi-nghiep-tinh-gon.png',
    isFeatured: true,
  },
  {
    title: 'Kinh Tế Học Cơ Bản Cho Người Mới Bắt Đầu',
    author: 'Thomas Sowell',
    category: 'Kinh tế',
    price: 195000,
    stock: 35,
    soldCount: 42,
    description: 'Giải thích mạch lạc quy luật cung cầu, lạm phát, thương mại tự do và cách thức vận hành của nền kinh tế toàn cầu không dùng công thức phức tạp.',
    imageUrl: '/images/books/kinh-te-hoc.jpg',
    isFeatured: false,
  },

  // 4. Thể loại: Kỹ năng
  {
    title: 'Đắc Nhân Tâm (How to Win Friends and Influence People)',
    author: 'Dale Carnegie',
    category: 'Kỹ năng',
    price: 88000,
    stock: 100,
    soldCount: 320,
    description: 'Cuốn sách gối đầu giường nổi tiếng nhất thế giới về nghệ thuật giao tiếp, thấu hiểu tâm lý và tạo dựng mối quan hệ chân thành, bền vững.',
    imageUrl: '/images/books/dac-nhan-tam.jpg',
    isFeatured: true,
  },
  {
    title: '7 Thói Quen Của Người Thành Đạt',
    author: 'Stephen R. Covey',
    category: 'Kỹ năng',
    price: 139000,
    stock: 50,
    soldCount: 115,
    description: 'Nguyên lý sống cốt lõi chuyển đổi từ tư duy phụ thuộc sang độc lập và tương thuộc nhằm đạt được thành công bền vững trong sự nghiệp và đời sống.',
    imageUrl: '/images/books/7-thoi-quen.png',
    isFeatured: true,
  },
];

async function seedDatabase() {
  console.log('🔄 Đang kết nối tới cơ sở dữ liệu MongoDB...');
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`✅ Kết nối MongoDB thành công: ${mongoose.connection.host}`);

    // 1. Tự động dọn dẹp các bộ sưu tập cũ
    console.log('🧹 Đang làm sạch dữ liệu cũ trong các Collections...');
    await mongoose.connection.collection('books').dropIndexes().catch(() => {});
    await Promise.all([
      User.deleteMany({}),
      Book.deleteMany({}),
      Order.deleteMany({}),
      Todo.deleteMany({}),
      Review.deleteMany({}),
    ]);
    console.log('✅ Đã dọn sạch collections: users, books, orders, todos');

    // 2. Tạo tài khoản mẫu
    console.log('👤 Đang tạo tài khoản Admin và Customer mẫu...');
    const adminEmail = process.env.ADMIN_EMAIL || 'phongpham293@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || '@Trang1882006';
    const salt = await bcrypt.genSalt(10);
    const adminPasswordHashed = await bcrypt.hash(adminPassword, salt);
    const customerPasswordHashed = await bcrypt.hash('customer123', salt);

    // Chèn tài khoản Admin và Customer đã băm mật khẩu
    const [adminUser, customerUser] = await User.insertMany([
      {
        fullName: 'Phạm Tuấn Phong (Quản trị viên)',
        email: adminEmail.toLowerCase().trim(),
        password: adminPasswordHashed,
        role: 'Admin',
      },
      {
        fullName: 'Nguyễn Văn Khách Hàng',
        email: 'customer@gmail.com',
        password: customerPasswordHashed,
        role: 'Customer',
      },
    ]);
    console.log(`✅ Tạo tài khoản Admin: ${adminEmail}`);
    console.log(`✅ Tạo tài khoản Customer: customer@gmail.com (Mật khẩu: customer123)`);

    // 3. Chèn danh mục sách mẫu
    console.log(`📚 Đang khởi tạo ${SAMPLE_BOOKS.length} đầu sách mẫu đa thể loại...`);
    const insertedBooks = await Book.insertMany(SAMPLE_BOOKS);
    console.log(`✅ Đã chèn thành công ${insertedBooks.length} sách mẫu với đầy đủ Index Text`);

    // 4. Tạo dữ liệu đơn hàng mẫu đa dạng mốc thời gian phục vụ Thống kê
    console.log('📝 Đang tạo dữ liệu đơn hàng mẫu phục vụ thống kê doanh thu...');
    const now = new Date();
    const subMonths = (m, d = 15) => new Date(now.getFullYear(), now.getMonth() - m, d, 10, 0, 0);

    const sampleOrders = [
      // Tháng này: 2 đơn Delivered, 1 Processing, 1 Pending
      {
        userId: customerUser._id,
        items: [
          { bookId: insertedBooks[0]._id, title: insertedBooks[0].title, quantity: 2, price: insertedBooks[0].price },
          { bookId: insertedBooks[8]._id, title: insertedBooks[8].title, quantity: 1, price: insertedBooks[8].price },
        ],
        totalAmount: insertedBooks[0].price * 2 + insertedBooks[8].price,
        shippingAddress: { fullName: 'Nguyễn Văn Khách Hàng', phone: '0987654321', address: '123 Cầu Giấy, Hà Nội' },
        paymentMethod: 'Online',
        paymentStatus: 'Paid',
        status: 'Delivered',
        createdAt: new Date(now.getFullYear(), now.getMonth(), 5),
      },
      {
        userId: customerUser._id,
        items: [
          { bookId: insertedBooks[3]._id, title: insertedBooks[3].title, quantity: 3, price: insertedBooks[3].price },
        ],
        totalAmount: insertedBooks[3].price * 3,
        shippingAddress: { fullName: 'Nguyễn Văn Khách Hàng', phone: '0987654321', address: '123 Cầu Giấy, Hà Nội' },
        paymentMethod: 'COD',
        paymentStatus: 'Paid',
        status: 'Delivered',
        createdAt: new Date(now.getFullYear(), now.getMonth(), 10),
      },
      {
        userId: customerUser._id,
        items: [
          { bookId: insertedBooks[1]._id, title: insertedBooks[1].title, quantity: 1, price: insertedBooks[1].price },
        ],
        totalAmount: insertedBooks[1].price,
        shippingAddress: { fullName: 'Nguyễn Văn Khách Hàng', phone: '0987654321', address: '123 Cầu Giấy, Hà Nội' },
        paymentMethod: 'COD',
        status: 'Processing',
        createdAt: new Date(now.getFullYear(), now.getMonth(), 18),
      },
      {
        userId: customerUser._id,
        items: [
          { bookId: insertedBooks[2]._id, title: insertedBooks[2].title, quantity: 1, price: insertedBooks[2].price },
        ],
        totalAmount: insertedBooks[2].price,
        shippingAddress: { fullName: 'Nguyễn Văn Khách Hàng', phone: '0987654321', address: '123 Cầu Giấy, Hà Nội' },
        paymentMethod: 'COD',
        status: 'Pending',
        createdAt: new Date(now.getFullYear(), now.getMonth(), 20),
      },
      // 1 đơn Cancelled
      {
        userId: customerUser._id,
        items: [
          { bookId: insertedBooks[5]._id, title: insertedBooks[5].title, quantity: 1, price: insertedBooks[5].price },
        ],
        totalAmount: insertedBooks[5].price,
        shippingAddress: { fullName: 'Nguyễn Văn Khách Hàng', phone: '0987654321', address: '123 Cầu Giấy, Hà Nội' },
        paymentMethod: 'COD',
        status: 'Cancelled',
        createdAt: new Date(now.getFullYear(), now.getMonth(), 12),
      },

      // Tháng trước (Month - 1)
      {
        userId: customerUser._id,
        items: [
          { bookId: insertedBooks[8]._id, title: insertedBooks[8].title, quantity: 2, price: insertedBooks[8].price },
          { bookId: insertedBooks[9]._id, title: insertedBooks[9].title, quantity: 1, price: insertedBooks[9].price },
        ],
        totalAmount: insertedBooks[8].price * 2 + insertedBooks[9].price,
        shippingAddress: { fullName: 'Nguyễn Văn Khách Hàng', phone: '0987654321', address: '123 Cầu Giấy, Hà Nội' },
        paymentMethod: 'Online',
        paymentStatus: 'Paid',
        status: 'Delivered',
        createdAt: subMonths(1, 10),
      },
      // Tháng - 2
      {
        userId: customerUser._id,
        items: [
          { bookId: insertedBooks[0]._id, title: insertedBooks[0].title, quantity: 1, price: insertedBooks[0].price },
        ],
        totalAmount: insertedBooks[0].price,
        shippingAddress: { fullName: 'Nguyễn Văn Khách Hàng', phone: '0987654321', address: '123 Cầu Giấy, Hà Nội' },
        paymentMethod: 'Online',
        paymentStatus: 'Paid',
        status: 'Delivered',
        createdAt: subMonths(2, 12),
      },
      // Tháng - 3
      {
        userId: customerUser._id,
        items: [
          { bookId: insertedBooks[3]._id, title: insertedBooks[3].title, quantity: 2, price: insertedBooks[3].price },
        ],
        totalAmount: insertedBooks[3].price * 2,
        shippingAddress: { fullName: 'Nguyễn Văn Khách Hàng', phone: '0987654321', address: '123 Cầu Giấy, Hà Nội' },
        paymentMethod: 'COD',
        paymentStatus: 'Paid',
        status: 'Delivered',
        createdAt: subMonths(3, 18),
      },
      // Tháng - 4
      {
        userId: customerUser._id,
        items: [
          { bookId: insertedBooks[6]._id, title: insertedBooks[6].title, quantity: 1, price: insertedBooks[6].price },
        ],
        totalAmount: insertedBooks[6].price,
        shippingAddress: { fullName: 'Nguyễn Văn Khách Hàng', phone: '0987654321', address: '123 Cầu Giấy, Hà Nội' },
        paymentMethod: 'COD',
        paymentStatus: 'Paid',
        status: 'Delivered',
        createdAt: subMonths(4, 22),
      },
    ];

    for (const orderData of sampleOrders) {
      await Order.create(orderData);
    }
    console.log(`✅ Đã chèn ${sampleOrders.length} đơn hàng mẫu đa dạng trạng thái và mốc thời gian`);

    // 5. Tạo các việc cần làm (Todo) mẫu
    await Todo.insertMany([
      {
        userId: customerUser._id,
        title: 'Đọc chương 1 & 2 cuốn "Nhà Giả Kim"',
        status: 'In-progress',
        priority: 'High',
        dueDate: '2026-11-25',
      },
      {
        userId: customerUser._id,
        title: 'Thực hành dự án React với sách Web Development',
        status: 'Pending',
        priority: 'Medium',
        dueDate: '2026-11-28',
      },
      {
        userId: customerUser._id,
        title: 'Lập dàn ý kế hoạch đọc sách tháng tới',
        status: 'Done',
        priority: 'Low',
        dueDate: '2026-11-20',
      },
    ]);
    console.log('✅ Đã tạo 3 tác vụ Todo mẫu');

    // 6. Tạo các đánh giá (Review) mẫu
    await Review.insertMany([
      {
        bookId: insertedBooks[0]._id, // React & Node.js
        userId: customerUser._id,
        rating: 5,
        comment: 'Sách viết rất thực chiến, giải thích cặn kẽ về async/await và kiến trúc MERN Stack! Rất đáng tiền.',
      },
      {
        bookId: insertedBooks[3]._id, // Nhà Giả Kim
        userId: customerUser._id,
        rating: 5,
        comment: 'Một tác phẩm triết lý kinh điển, đọc đi đọc lại vẫn tìm thấy nguồn cảm hứng dạt dào để theo đuổi ước mơ.',
      },
      {
        bookId: insertedBooks[8]._id, // Đắc Nhân Tâm
        userId: customerUser._id,
        rating: 5,
        comment: 'Những bài học đắt giá về nghệ thuật ứng xử và lắng nghe chân thành. Khuyên mọi người nên đọc ít nhất một lần.',
      },
    ]);
    console.log('✅ Đã tạo 3 đánh giá (Review) mẫu');

    console.log('\n🎉 ================================================');
    console.log('🎉 KHỞI TẠO DỮ LIỆU SEED DATABASE HOÀN TẤT 100%!');
    console.log('🎉 ================================================');
  } catch (error) {
    console.error('❌ Lỗi khi khởi tạo Seed Data:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Đã ngắt kết nối an toàn với MongoDB.');
  }
}

seedDatabase();
