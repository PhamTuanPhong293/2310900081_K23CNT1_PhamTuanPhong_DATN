/**
 * Dữ liệu mẫu cho toàn bộ 12 collection.
 * File này chỉ dựng dữ liệu (không kết nối DB) nên có thể kiểm tra với schema mà không cần MongoDB.
 */

import mongoose from 'mongoose';
import { AUTHOR_BIOS } from './authorBios.js';
import { VERIFIED_BOOK_SPECS } from './verifiedBookSpecs.js';

const { ObjectId } = mongoose.Types;
const newId = () => new ObjectId();

const DAY = 24 * 60 * 60 * 1000;

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

const pad = (n, len = 2) => String(n).padStart(len, '0');
const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;

/** Danh sách sách mẫu (giữ nguyên nội dung seed cũ) */
const SAMPLE_BOOKS = [
  { title: 'Lập Trình Web với React.js và Node.js Toàn Tập', author: 'Nguyễn Văn Hùng', category: 'Lập trình', price: 189000, originalPrice: 219000, stock: 45, soldCount: 142, description: 'Cẩm nang toàn diện về xây dựng ứng dụng web hiện đại từ giao diện ReactJS, Single Page Application đến hệ thống RESTful API bất đồng bộ với Node.js và MongoDB.', imageUrl: '/images/books/react-nodejs.jpg', isFeatured: true, tags: ['react', 'nodejs', 'web'] },
  { title: 'Python Cơ Bản Dành Cho Phân Tích Dữ Liệu và AI', author: 'Trần Minh Đức', category: 'Lập trình', price: 165000, stock: 30, soldCount: 88, description: 'Khám phá cú pháp Python hiện đại, ứng dụng thư viện NumPy, Pandas và làm quen với nền tảng trí tuệ nhân tạo (AI/Machine Learning).', imageUrl: '/images/books/python-ai.jpg', isFeatured: true, tags: ['python', 'ai', 'data'] },
  { title: 'Cấu Trúc Dữ Liệu và Giải Thuật Thực Chiến', author: 'Lê Thanh Tùng', category: 'Lập trình', price: 215000, stock: 3, soldCount: 54, description: 'Tổng hợp các giải thuật tìm kiếm, sắp xếp kinh điển, cấu trúc cây, đồ thị và kỹ năng tối ưu độ phức tạp thuật toán O(n) trong phỏng vấn kỹ thuật.', imageUrl: '/images/books/dsa.png', isFeatured: false, tags: ['giai-thuat', 'phong-van'] },
  { title: 'Nhà Giả Kim', author: 'Paulo Coelho', category: 'Văn học', price: 79000, originalPrice: 95000, stock: 80, soldCount: 210, description: 'Tiểu thuyết kinh điển truyền cảm hứng sâu sắc về hành trình theo đuổi ước mơ và lắng nghe tiếng nói của trái tim qua chuyến phiêu lưu của chàng chăn cừu Santiago.', imageUrl: '/images/books/nha-gia-kim.jpg', isFeatured: true, tags: ['tieu-thuyet', 'kinh-dien'] },
  { title: 'Hoàng Tử Bé', author: 'Antoine de Saint-Exupéry', category: 'Văn học', price: 68000, stock: 60, soldCount: 95, description: 'Một tác phẩm văn học bất hủ giàu chất thơ và triết lý nhân sinh về tình bạn, tình yêu cùng cái nhìn trong trẻo về thế giới người lớn.', imageUrl: '/images/books/hoang-tu-be.jpg', isFeatured: false, tags: ['kinh-dien', 'thieu-nhi'] },
  { title: 'Dế Mèn Phiêu Lưu Ký', author: 'Tô Hoài', category: 'Văn học', price: 55000, stock: 90, soldCount: 76, description: 'Tác phẩm văn học thiếu nhi Việt Nam xuất sắc nhất mọi thời đại, kể về bài học trưởng thành và lý tưởng hòa bình của chú Dế Mèn.', imageUrl: '/images/books/de-men.jpg', isFeatured: false, tags: ['thieu-nhi', 'viet-nam'] },
  { title: 'Khởi Nghiệp Tinh Gọn (The Lean Startup)', author: 'Eric Ries', category: 'Kinh tế', price: 145000, stock: 4, soldCount: 65, description: 'Mô hình phát triển sản phẩm đột phá thông qua chu trình Xây dựng - Đo lường - Học hỏi giúp các công ty khởi nghiệp tiết kiệm tối đa nguồn lực.', imageUrl: '/images/books/khoi-nghiep-tinh-gon.png', isFeatured: true, tags: ['khoi-nghiep', 'startup'] },
  { title: 'Kinh Tế Học Cơ Bản Cho Người Mới Bắt Đầu', author: 'Thomas Sowell', category: 'Kinh tế', price: 195000, stock: 35, soldCount: 42, description: 'Giải thích mạch lạc quy luật cung cầu, lạm phát, thương mại tự do và cách thức vận hành của nền kinh tế toàn cầu không dùng công thức phức tạp.', imageUrl: '/images/books/kinh-te-hoc.jpg', isFeatured: false, tags: ['kinh-te-hoc'] },
  { title: 'Đắc Nhân Tâm (How to Win Friends and Influence People)', author: 'Dale Carnegie', category: 'Kỹ năng', price: 88000, originalPrice: 110000, stock: 100, soldCount: 320, description: 'Cuốn sách gối đầu giường nổi tiếng nhất thế giới về nghệ thuật giao tiếp, thấu hiểu tâm lý và tạo dựng mối quan hệ chân thành, bền vững.', imageUrl: '/images/books/dac-nhan-tam.jpg', isFeatured: true, tags: ['giao-tiep', 'ky-nang-song'] },
  { title: '7 Thói Quen Của Người Thành Đạt', author: 'Stephen R. Covey', category: 'Kỹ năng', price: 139000, stock: 50, soldCount: 115, description: 'Nguyên lý sống cốt lõi chuyển đổi từ tư duy phụ thuộc sang độc lập và tương thuộc nhằm đạt được thành công bền vững trong sự nghiệp và đời sống.', imageUrl: '/images/books/7-thoi-quen.png', isFeatured: true, tags: ['phat-trien-ban-than'] },
  { title: 'Người Giàu Nhất Thành Babylon', author: 'George S. Clason', category: 'Kinh tế', price: 119000, stock: 25, soldCount: 0, description: 'Những câu chuyện ngụ ngôn về tiết kiệm, thoát nợ, đầu tư khôn ngoan và xây dựng sự thịnh vượng bền vững.', imageUrl: 'https://placehold.co/300x400?text=Babylon', isFeatured: false, tags: ['tai-chinh-ca-nhan', 'kinh-dien'] },
  { title: 'Tâm Lý Học Về Tiền', author: 'Morgan Housel', category: 'Kinh tế', price: 239000, stock: 25, soldCount: 0, description: '19 câu chuyện giúp hiểu cách tâm lý và hành vi ảnh hưởng tới các quyết định tiền bạc, rủi ro và hạnh phúc.', imageUrl: 'https://placehold.co/300x400?text=Money', isFeatured: false, tags: ['tai-chinh-ca-nhan', 'tam-ly'] },
  { title: 'Kỹ Năng Phát Triển Bản Thân', author: 'Kwon Min Chang', category: 'Kỹ năng', price: 145000, stock: 25, soldCount: 0, description: 'Gợi ý thực tế về tư duy, quan hệ, thành công và cách ứng xử để vượt qua khó khăn và sống tích cực hơn.', imageUrl: 'https://placehold.co/300x400?text=Personal+Growth', isFeatured: false, tags: ['phat-trien-ban-than', 'ky-nang-song'] },
  { title: 'Tuyên Ngôn Của Người Anh Hùng Đời Thường', author: 'Robin Sharma', category: 'Kỹ năng', price: 190000, stock: 25, soldCount: 0, description: 'Những bài học và phương pháp xây dựng thói quen, phát huy tiềm năng và sống có mục đích trong đời sống thường ngày.', imageUrl: 'https://placehold.co/300x400?text=Everyday+Hero', isFeatured: false, tags: ['phat-trien-ban-than', 'truyen-cam-hung'] },
  { title: 'AI 2041: 10 Viễn Cảnh Cho Tương Lai', author: 'Kai-Fu Lee, Chen Qiufan', category: 'Trí tuệ nhân tạo', price: 298000, stock: 20, soldCount: 0, description: 'Mười câu chuyện giả tưởng đi cùng phân tích về những cách trí tuệ nhân tạo có thể định hình cuộc sống trong tương lai.', imageUrl: 'https://placehold.co/300x400?text=AI+2041', isFeatured: true, tags: ['tri-tue-nhan-tao', 'cong-nghe'] },
  { title: 'AI - Trí Tuệ Nhân Tạo: 101 Điều Cần Biết Về Tương Lai', author: 'Lasse Rouhiainen', category: 'Trí tuệ nhân tạo', price: 125000, stock: 20, soldCount: 0, description: 'Cuốn sách giới thiệu những khái niệm nền tảng về trí tuệ nhân tạo và cách công nghệ này đang dần hiện diện trong cuộc sống. Qua các ví dụ gần gũi về công việc, giao thông và sinh hoạt hằng ngày, tác giả giúp người đọc hình dung AI có thể thay đổi cách chúng ta học tập, làm việc và đưa ra quyết định ra sao. Sách cũng gợi mở những cơ hội, thách thức và vấn đề cần cân nhắc khi AI tiếp tục phát triển, phù hợp với độc giả muốn tìm hiểu chủ đề mà chưa cần nền tảng kỹ thuật chuyên sâu.', imageUrl: 'https://placehold.co/300x400?text=AI+101', isFeatured: false, tags: ['tri-tue-nhan-tao', 'cong-nghe'] },
  { title: 'Cho Tôi Xin Một Vé Đi Tuổi Thơ', author: 'Nguyễn Nhật Ánh', category: 'Văn học', price: 90000, stock: 30, soldCount: 0, description: 'Câu chuyện hóm hỉnh và giàu hoài niệm về tình bạn, trò chơi và thế giới tuổi thơ qua góc nhìn của bốn đứa trẻ.', imageUrl: 'https://placehold.co/300x400?text=Ticket+to+Childhood', isFeatured: false, tags: ['van-hoc-viet-nam', 'tuoi-tho'] },
  { title: 'Cây Cam Ngọt Của Tôi', author: 'José Mauro de Vasconcelos', category: 'Văn học', price: 125000, stock: 30, soldCount: 0, description: 'Tiểu thuyết giàu cảm xúc về cậu bé Zezé, hành trình trưởng thành, nỗi đau và tình yêu thương.', imageUrl: 'https://placehold.co/300x400?text=My+Sweet+Orange+Tree', isFeatured: false, tags: ['tieu-thuyet', 'van-hoc-nuoc-ngoai'] },
];

const CATEGORY_DEFS = [
  { name: 'Lập trình', description: 'Sách về lập trình, công nghệ phần mềm, dữ liệu và trí tuệ nhân tạo' },
  { name: 'Văn học', description: 'Tiểu thuyết, truyện thiếu nhi và các tác phẩm văn học kinh điển' },
  { name: 'Kinh tế', description: 'Kinh tế học, khởi nghiệp, quản trị và tài chính' },
  { name: 'Kỹ năng', description: 'Kỹ năng sống, giao tiếp và phát triển bản thân' },
];

const REVIEW_SPECS = [
  // [người dùng, sách, số sao, ngày trước, nhận xét]
  [0, 0, 5, 20, 'Sách viết rất thực chiến, giải thích cặn kẽ về async/await và kiến trúc MERN Stack! Rất đáng tiền.'],
  [1, 0, 4, 15, 'Nội dung đầy đủ, ví dụ dễ làm theo. Mình mong có thêm phần triển khai lên server.'],
  [2, 0, 5, 9, 'Làm theo từng chương là dựng được ứng dụng hoàn chỉnh. Rất phù hợp cho sinh viên.'],
  [2, 1, 4, 12, 'Phần Pandas giải thích rõ ràng, bài tập vừa sức.'],
  [0, 3, 5, 30, 'Một tác phẩm triết lý kinh điển, đọc đi đọc lại vẫn tìm thấy nguồn cảm hứng để theo đuổi ước mơ.'],
  [1, 3, 5, 18, 'Cuốn sách nhỏ nhưng để lại nhiều suy nghĩ. Bản in đẹp.'],
  [1, 4, 4, 7, 'Câu chuyện nhẹ nhàng nhưng sâu sắc, hợp để tặng bạn bè.'],
  [0, 8, 5, 25, 'Những bài học đắt giá về nghệ thuật ứng xử và lắng nghe chân thành. Khuyên mọi người nên đọc ít nhất một lần.'],
  [1, 8, 4, 10, 'Dễ đọc, nhiều ví dụ thực tế trong giao tiếp hằng ngày.'],
  [2, 9, 3, 5, 'Nội dung hay nhưng hơi dài, cần đọc chậm để áp dụng.'],
];

/**
 * Dựng toàn bộ dữ liệu mẫu.
 * @param {{ adminEmail: string, adminPassword: string }} options
 */
export function buildSeedData({ adminEmail, adminPassword }) {
  const now = new Date();
  const monthDate = (monthsAgo, day) => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1, 10, 0, 0);
    const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, lastDay));
    // Không để ngày tạo đơn nằm trong tương lai
    return d > now ? new Date(now.getTime() - DAY) : d;
  };

  /* ---------- users ---------- */
  const users = [
    { _id: newId(), fullName: 'Phạm Tuấn Phong (Quản trị viên)', email: adminEmail.toLowerCase().trim(), password: adminPassword, role: 'Admin', phone: '', emailVerified: true },
    { _id: newId(), fullName: 'Nguyễn Văn Khách Hàng', email: 'customer@gmail.com', password: 'customer123', role: 'Customer', phone: '0987654321', emailVerified: true },
    { _id: newId(), fullName: 'Nguyễn Thị Lan', email: 'lan.nguyen@example.com', password: 'customer123', role: 'Customer', phone: '0912345678', emailVerified: true },
    { _id: newId(), fullName: 'Trần Quang Minh', email: 'minh.tran@example.com', password: 'customer123', role: 'Customer', phone: '0933456789', emailVerified: false },
  ];
  const customers = [users[1], users[2], users[3]]; // chỉ số 0, 1, 2 trong REVIEW_SPECS và đơn hàng

  /* ---------- categories ---------- */
  const categories = CATEGORY_DEFS.map((c) => ({
    _id: newId(),
    name: c.name,
    slug: slugify(c.name),
    description: c.description,
    imageUrl: '',
    parentId: null,
    isActive: true,
  }));
  // Một thể loại con để minh họa quan hệ cha - con (parentId)
  categories.push({
    _id: newId(),
    name: 'Trí tuệ nhân tạo',
    slug: 'tri-tue-nhan-tao',
    description: 'Machine Learning, Deep Learning và ứng dụng AI',
    imageUrl: '',
    parentId: categories[0]._id,
    isActive: true,
  });
  const categoryByName = new Map(categories.map((c) => [c.name, c]));

  /* ---------- authors ---------- */
  const authorNames = [...new Set(SAMPLE_BOOKS.map((b) => b.author))];
  const authors = authorNames.map((name) => ({
    _id: newId(),
    name,
    slug: slugify(name),
    bio: AUTHOR_BIOS[name] || '',
    avatarUrl: '',
  }));
  const authorByName = new Map(authors.map((a) => [a.name, a]));

  /* ---------- reviews (tính trước để cập nhật điểm trung bình cho sách) ---------- */
  const books = SAMPLE_BOOKS.map((b) => ({
    _id: newId(),
    ...b,
    ...VERIFIED_BOOK_SPECS[b.title],
    authorId: authorByName.get(b.author)._id,
    categoryId: categoryByName.get(b.category)._id,
    originalPrice: b.originalPrice ?? null,
    discountPercent: b.originalPrice ? Math.round((1 - b.price / b.originalPrice) * 100) : 0,
    ratingAvg: 0,
    ratingCount: 0,
    isActive: true,
  }));

  const reviews = REVIEW_SPECS.map(([u, b, rating, daysAgo, comment]) => ({
    _id: newId(),
    bookId: books[b]._id,
    userId: customers[u]._id,
    rating,
    comment,
    createdAt: new Date(now.getTime() - daysAgo * DAY),
    updatedAt: new Date(now.getTime() - daysAgo * DAY),
  }));

  for (const book of books) {
    const own = reviews.filter((r) => String(r.bookId) === String(book._id));
    if (own.length > 0) {
      book.ratingCount = own.length;
      book.ratingAvg = Math.round((own.reduce((s, r) => s + r.rating, 0) / own.length) * 10) / 10;
    }
  }

  /* ---------- coupons ---------- */
  const coupons = [
    { _id: newId(), code: 'WELCOME10', discountType: 'percent', value: 10, minOrderAmount: 100000, maxUses: 100, usedCount: 0, startDate: new Date(now.getTime() - 60 * DAY), endDate: new Date(now.getTime() + 90 * DAY), isActive: true },
    { _id: newId(), code: 'GIAM50K', discountType: 'fixed', value: 50000, minOrderAmount: 300000, maxUses: 50, usedCount: 0, startDate: new Date(now.getTime() - 30 * DAY), endDate: new Date(now.getTime() + 60 * DAY), isActive: true },
    { _id: newId(), code: 'TET2026', discountType: 'percent', value: 20, minOrderAmount: 0, maxUses: 200, usedCount: 0, startDate: new Date(now.getTime() - 120 * DAY), endDate: new Date(now.getTime() - 30 * DAY), isActive: false },
  ];
  const couponByCode = new Map(coupons.map((c) => [c.code, c]));

  /* ---------- orders và payments ---------- */
  // [chỉ số khách, [[chỉ số sách, số lượng], ...], phương thức, trạng thái, ngày tạo, mã giảm giá]
  const ORDER_SPECS = [
    [0, [[0, 2], [8, 1]], 'Online', 'Delivered', monthDate(0, 5)],
    [0, [[3, 3]], 'COD', 'Delivered', monthDate(0, 10)],
    [1, [[1, 1]], 'COD', 'Processing', monthDate(0, 18)],
    [2, [[2, 1]], 'COD', 'Pending', monthDate(0, 20)],
    [1, [[5, 1]], 'COD', 'Cancelled', monthDate(0, 12)],
    [0, [[8, 2], [9, 1]], 'Online', 'Delivered', monthDate(1, 10), 'WELCOME10'],
    [2, [[0, 1]], 'Online', 'Delivered', monthDate(2, 12)],
    [1, [[3, 2]], 'COD', 'Delivered', monthDate(3, 18)],
    [0, [[6, 1]], 'COD', 'Delivered', monthDate(4, 22)],
  ];

  const orders = [];
  const payments = [];

  ORDER_SPECS.forEach(([u, lines, method, status, createdAt, code], i) => {
    const customer = customers[u];
    const items = lines.map(([b, quantity]) => ({
      bookId: books[b]._id,
      title: books[b].title,
      imageUrl: books[b].imageUrl,
      quantity,
      price: books[b].price,
    }));
    const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);

    let discountAmount = 0;
    if (code) {
      const coupon = couponByCode.get(code);
      discountAmount =
        coupon.discountType === 'percent' ? Math.floor((subtotal * coupon.value) / 100) : coupon.value;
      discountAmount = Math.min(discountAmount, subtotal);
      if (status !== 'Cancelled') coupon.usedCount += 1;
    }
    const totalAmount = subtotal - discountAmount;

    const at = (days) => new Date(createdAt.getTime() + days * DAY);
    const statusHistory = [{ status: 'Pending', at: createdAt }];
    let deliveredAt = null;
    let cancelledAt = null;
    if (status === 'Processing' || status === 'Delivered') statusHistory.push({ status: 'Processing', at: at(1) });
    if (status === 'Delivered') {
      deliveredAt = at(3);
      statusHistory.push({ status: 'Delivered', at: deliveredAt });
    }
    if (status === 'Cancelled') {
      cancelledAt = at(1);
      statusHistory.push({ status: 'Cancelled', at: cancelledAt });
    }

    let paymentStatus = 'Unpaid';
    if (method === 'Online') paymentStatus = 'Paid';
    if (method === 'COD' && status === 'Delivered') paymentStatus = 'Paid';

    const orderId = newId();
    const orderCode = `ORD-${ymd(createdAt)}-${pad(i + 1, 3)}`;

    orders.push({
      _id: orderId,
      orderCode,
      userId: customer._id,
      items,
      subtotal,
      shippingFee: 0,
      discountAmount,
      couponCode: code || '',
      totalAmount,
      shippingAddress: {
        fullName: customer.fullName,
        phone: customer.phone,
        address: '123 Cầu Giấy',
        city: 'Hà Nội',
        district: 'Cầu Giấy',
        ward: 'Dịch Vọng',
      },
      paymentMethod: method,
      paymentStatus,
      status,
      note: '',
      statusHistory,
      deliveredAt,
      cancelledAt,
      createdAt,
      updatedAt: at(status === 'Pending' ? 0 : 1),
    });

    let payStatus = 'Pending';
    let paidAt = null;
    if (method === 'Online') {
      payStatus = 'Success';
      paidAt = createdAt;
    } else if (status === 'Delivered') {
      payStatus = 'Success';
      paidAt = deliveredAt;
    } else if (status === 'Cancelled') {
      payStatus = 'Failed';
    }
    payments.push({
      _id: newId(),
      orderId,
      userId: customer._id,
      method,
      amount: totalAmount,
      status: payStatus,
      transactionId: method === 'Online' ? `SIM-${orderCode}` : '',
      paidAt,
      createdAt,
      updatedAt: paidAt || createdAt,
    });
  });

  /* ---------- addresses ---------- */
  const addresses = [
    { _id: newId(), userId: customers[0]._id, fullName: customers[0].fullName, phone: '0987654321', address: '123 Cầu Giấy', city: 'Hà Nội', district: 'Cầu Giấy', ward: 'Dịch Vọng', isDefault: true },
    { _id: newId(), userId: customers[0]._id, fullName: customers[0].fullName, phone: '0987654321', address: 'Số 1 Đại Cồ Việt', city: 'Hà Nội', district: 'Hai Bà Trưng', ward: 'Bách Khoa', isDefault: false },
    { _id: newId(), userId: customers[1]._id, fullName: customers[1].fullName, phone: '0912345678', address: '45 Nguyễn Trãi', city: 'Hà Nội', district: 'Thanh Xuân', ward: 'Thượng Đình', isDefault: true },
    { _id: newId(), userId: customers[2]._id, fullName: customers[2].fullName, phone: '0933456789', address: '78 Lê Lợi', city: 'Đà Nẵng', district: 'Hải Châu', ward: 'Thạch Thang', isDefault: true },
  ];

  /* ---------- carts và wishlists ---------- */
  const carts = [
    { _id: newId(), userId: customers[0]._id, items: [{ bookId: books[1]._id, quantity: 1 }, { bookId: books[4]._id, quantity: 2 }] },
    { _id: newId(), userId: customers[1]._id, items: [{ bookId: books[9]._id, quantity: 1 }] },
  ];
  const wishlists = [
    { _id: newId(), userId: customers[0]._id, bookIds: [books[2]._id, books[6]._id, books[7]._id] },
    { _id: newId(), userId: customers[2]._id, bookIds: [books[0]._id, books[8]._id] },
  ];

  /* ---------- todos (kế hoạch đọc sách, gắn với sách) ---------- */
  const inDays = (n) => new Date(now.getTime() + n * DAY);
  const todoOf = (u, b, title, status, priority, dueInDays, description = '') => ({
    _id: newId(),
    userId: customers[u]._id,
    bookId: b === null ? null : books[b]._id,
    bookTitle: b === null ? '' : books[b].title,
    title,
    description,
    status,
    priority,
    dueDate: inDays(dueInDays),
  });
  const todos = [
    todoOf(0, 3, 'Đọc chương 1 và 2 cuốn "Nhà Giả Kim"', 'In-progress', 'High', 2),
    todoOf(0, 0, 'Thực hành dự án React với sách Web Development', 'Pending', 'Medium', 7),
    todoOf(0, null, 'Lập dàn ý kế hoạch đọc sách tháng tới', 'Done', 'Low', -3),
    todoOf(0, 8, 'Đọc xong phần 1 của "Đắc Nhân Tâm"', 'Pending', 'Medium', 5),
    todoOf(1, 4, 'Đọc "Hoàng Tử Bé" trong cuối tuần', 'In-progress', 'Low', 3),
    todoOf(2, 1, 'Làm bài tập Pandas ở chương 3', 'Pending', 'High', 4, 'Chuẩn bị dữ liệu mẫu trước khi làm bài'),
  ];

  return { users, categories, authors, books, reviews, coupons, orders, payments, addresses, carts, wishlists, todos };
}
