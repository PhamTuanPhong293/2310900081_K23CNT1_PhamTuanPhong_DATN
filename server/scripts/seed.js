/**
 * Seed dữ liệu: tạo tài khoản Admin và 24 sách mẫu.
 * Có thể chạy lại nhiều lần mà không tạo trùng (upsert theo email / title).
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Book from '../models/Book.js';

// Kiểm tra biến môi trường bắt buộc
const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('❌ Thiếu MONGO_URI, ADMIN_EMAIL hoặc ADMIN_PASSWORD trong .env');
  process.exit(1);
}

if (ADMIN_PASSWORD.length < 8) {
  console.error('❌ ADMIN_PASSWORD phải có ít nhất 8 ký tự');
  process.exit(1);
}

// Dữ liệu 24 sách mẫu đa thể loại
const SEED_BOOKS = [
  // --- Lập trình Web ---
  {
    title: 'JavaScript từ cơ bản đến nâng cao',
    author: 'Nguyễn Văn Hùng',
    category: 'Lập trình Web',
    price: 185000,
    stock: 30,
    description: 'Cuốn sách toàn diện về JavaScript hiện đại, từ ES6+ đến các design pattern phổ biến trong phát triển web.',
    imageUrl: 'https://placehold.co/300x400?text=JavaScript',
    isFeatured: true,
  },
  {
    title: 'React.js thực chiến',
    author: 'Trần Minh Đức',
    category: 'Lập trình Web',
    price: 220000,
    stock: 25,
    description: 'Hướng dẫn xây dựng ứng dụng Single Page Application với ReactJS, React Router, Context API và Hooks.',
    imageUrl: 'https://placehold.co/300x400?text=ReactJS',
    isFeatured: true,
  },
  {
    title: 'Node.js và MongoDB — Backend hiện đại',
    author: 'Lê Thanh Tùng',
    category: 'Lập trình Web',
    price: 198000,
    stock: 20,
    description: 'Xây dựng REST API chuyên nghiệp với Node.js, kết nối MongoDB và triển khai ứng dụng lên cloud.',
    imageUrl: 'https://placehold.co/300x400?text=NodeJS',
    isFeatured: true,
  },
  {
    title: 'HTML & CSS — Nền tảng lập trình web',
    author: 'Phạm Quốc Bảo',
    category: 'Lập trình Web',
    price: 145000,
    stock: 40,
    description: 'Kiến thức nền tảng HTML5 và CSS3 dành cho người mới bắt đầu học lập trình web.',
    imageUrl: 'https://placehold.co/300x400?text=HTML+CSS',
    isFeatured: false,
  },
  {
    title: 'Tailwind CSS — Thiết kế giao diện nhanh',
    author: 'Võ Hoàng Anh',
    category: 'Lập trình Web',
    price: 165000,
    stock: 18,
    description: 'Làm chủ Tailwind CSS utility-first framework, xây dựng giao diện responsive đẹp mắt và nhất quán.',
    imageUrl: 'https://placehold.co/300x400?text=TailwindCSS',
    isFeatured: false,
  },
  {
    title: 'TypeScript — Lập trình an toàn kiểu',
    author: 'Đặng Hữu Phúc',
    category: 'Lập trình Web',
    price: 210000,
    stock: 15,
    description: 'Từ JavaScript sang TypeScript: hệ thống kiểu, generics, decorators và tích hợp với React.',
    imageUrl: 'https://placehold.co/300x400?text=TypeScript',
    isFeatured: false,
  },

  // --- Lập trình chung ---
  {
    title: 'Python cho người mới bắt đầu',
    author: 'Hoàng Thị Mai',
    category: 'Lập trình',
    price: 155000,
    stock: 35,
    description: 'Nhập môn lập trình Python với các bài tập thực hành từ đơn giản đến phức tạp.',
    imageUrl: 'https://placehold.co/300x400?text=Python',
    isFeatured: true,
  },
  {
    title: 'Cấu trúc dữ liệu và giải thuật',
    author: 'Nguyễn Đức Nghĩa',
    category: 'Lập trình',
    price: 230000,
    stock: 22,
    description: 'Các cấu trúc dữ liệu quan trọng và giải thuật kinh điển, minh hoạ bằng C++ và Python.',
    imageUrl: 'https://placehold.co/300x400?text=DSA',
    isFeatured: false,
  },

  // --- Trí tuệ nhân tạo ---
  {
    title: 'Nhập môn Trí tuệ nhân tạo',
    author: 'GS. Phan Duy Hưng',
    category: 'Trí tuệ nhân tạo',
    price: 275000,
    stock: 12,
    description: 'Tổng quan về AI, Machine Learning, Deep Learning và các ứng dụng thực tế trong đời sống.',
    imageUrl: 'https://placehold.co/300x400?text=AI',
    isFeatured: true,
  },
  {
    title: 'Machine Learning cơ bản',
    author: 'Vũ Hữu Tiệp',
    category: 'Trí tuệ nhân tạo',
    price: 295000,
    stock: 14,
    description: 'Lý thuyết và thực hành Machine Learning bằng Python, scikit-learn và TensorFlow.',
    imageUrl: 'https://placehold.co/300x400?text=ML',
    isFeatured: false,
  },

  // --- Kỹ năng mềm ---
  {
    title: 'Đắc nhân tâm',
    author: 'Dale Carnegie',
    category: 'Kỹ năng',
    price: 86000,
    stock: 50,
    description: 'Cuốn sách kinh điển về nghệ thuật giao tiếp và ứng xử, giúp bạn thành công trong cuộc sống.',
    imageUrl: 'https://placehold.co/300x400?text=DacNhanTam',
    isFeatured: true,
  },
  {
    title: 'Nghĩ giàu làm giàu',
    author: 'Napoleon Hill',
    category: 'Kỹ năng',
    price: 95000,
    stock: 45,
    description: '13 nguyên tắc vàng để đạt được thành công tài chính và sự nghiệp.',
    imageUrl: 'https://placehold.co/300x400?text=NghiGiau',
    isFeatured: false,
  },
  {
    title: '7 thói quen hiệu quả',
    author: 'Stephen R. Covey',
    category: 'Kỹ năng',
    price: 115000,
    stock: 30,
    description: 'Phát triển bản thân và trở nên hiệu quả hơn trong công việc lẫn cuộc sống.',
    imageUrl: 'https://placehold.co/300x400?text=7ThoiQuen',
    isFeatured: true,
  },
  {
    title: 'Tư duy nhanh và chậm',
    author: 'Daniel Kahneman',
    category: 'Kỹ năng',
    price: 169000,
    stock: 20,
    description: 'Khám phá hai hệ thống tư duy chi phối mọi quyết định của con người.',
    imageUrl: 'https://placehold.co/300x400?text=TuDuy',
    isFeatured: false,
  },

  // --- Văn học Việt Nam ---
  {
    title: 'Dế Mèn phiêu lưu ký',
    author: 'Tô Hoài',
    category: 'Văn học',
    price: 55000,
    stock: 60,
    description: 'Tác phẩm kinh điển văn học thiếu nhi Việt Nam, hành trình phiêu lưu của chú Dế Mèn.',
    imageUrl: 'https://placehold.co/300x400?text=DeMen',
    isFeatured: false,
  },
  {
    title: 'Số đỏ',
    author: 'Vũ Trọng Phụng',
    category: 'Văn học',
    price: 78000,
    stock: 25,
    description: 'Tiểu thuyết trào phúng nổi tiếng về xã hội Việt Nam thời Pháp thuộc.',
    imageUrl: 'https://placehold.co/300x400?text=SoDo',
    isFeatured: false,
  },
  {
    title: 'Tắt đèn',
    author: 'Ngô Tất Tố',
    category: 'Văn học',
    price: 62000,
    stock: 30,
    description: 'Bức tranh hiện thực về cuộc sống nông thôn Việt Nam trước Cách mạng.',
    imageUrl: 'https://placehold.co/300x400?text=TatDen',
    isFeatured: false,
  },

  // --- Văn học nước ngoài ---
  {
    title: 'Nhà giả kim',
    author: 'Paulo Coelho',
    category: 'Văn học',
    price: 69000,
    stock: 55,
    description: 'Hành trình theo đuổi giấc mơ của chàng chăn cừu Santiago qua sa mạc Sahara.',
    imageUrl: 'https://placehold.co/300x400?text=NhaGiaKim',
    isFeatured: true,
  },
  {
    title: 'Hoàng tử bé',
    author: 'Antoine de Saint-Exupéry',
    category: 'Văn học',
    price: 52000,
    stock: 70,
    description: 'Câu chuyện giản dị mà sâu sắc về tình bạn, tình yêu và ý nghĩa cuộc sống.',
    imageUrl: 'https://placehold.co/300x400?text=HoangTuBe',
    isFeatured: true,
  },

  // --- Kinh tế ---
  {
    title: 'Kinh tế học vĩ mô',
    author: 'N. Gregory Mankiw',
    category: 'Kinh tế',
    price: 320000,
    stock: 10,
    description: 'Giáo trình kinh tế học vĩ mô tiêu chuẩn quốc tế, bản dịch tiếng Việt.',
    imageUrl: 'https://placehold.co/300x400?text=KinhTe',
    isFeatured: false,
  },
  {
    title: 'Khởi nghiệp tinh gọn',
    author: 'Eric Ries',
    category: 'Kinh tế',
    price: 135000,
    stock: 28,
    description: 'Phương pháp Lean Startup giúp xây dựng doanh nghiệp thành công với ít rủi ro hơn.',
    imageUrl: 'https://placehold.co/300x400?text=LeanStartup',
    isFeatured: true,
  },

  // --- Khoa học ---
  {
    title: 'Lược sử thời gian',
    author: 'Stephen Hawking',
    category: 'Khoa học',
    price: 125000,
    stock: 18,
    description: 'Hành trình khám phá vũ trụ từ Big Bang đến hố đen, viết cho đại chúng.',
    imageUrl: 'https://placehold.co/300x400?text=LuocSu',
    isFeatured: false,
  },
  {
    title: 'Sapiens — Lược sử loài người',
    author: 'Yuval Noah Harari',
    category: 'Khoa học',
    price: 179000,
    stock: 20,
    description: 'Từ người vượn đến thời đại công nghệ: lịch sử 70.000 năm của loài Homo Sapiens.',
    imageUrl: 'https://placehold.co/300x400?text=Sapiens',
    isFeatured: true,
  },

  // --- Ngoại ngữ ---
  {
    title: 'English Grammar in Use',
    author: 'Raymond Murphy',
    category: 'Ngoại ngữ',
    price: 195000,
    stock: 35,
    description: 'Sách ngữ pháp tiếng Anh bán chạy nhất thế giới, phù hợp trình độ trung cấp.',
    imageUrl: 'https://placehold.co/300x400?text=Grammar',
    isFeatured: false,
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Đã kết nối MongoDB');

    // --- Tạo tài khoản Admin ---
    const existingAdmin = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
    if (existingAdmin) {
      console.log(`ℹ️  Admin "${ADMIN_EMAIL}" đã tồn tại — bỏ qua`);
    } else {
      await User.create({
        fullName: 'Quản trị viên',
        email: ADMIN_EMAIL.toLowerCase(),
        password: ADMIN_PASSWORD,
        role: 'Admin',
      });
      console.log(`✅ Đã tạo tài khoản Admin: ${ADMIN_EMAIL}`);
    }

    // --- Tạo sách mẫu (bỏ qua sách đã có cùng title) ---
    let created = 0;
    let skipped = 0;
    for (const bookData of SEED_BOOKS) {
      const exists = await Book.findOne({ title: bookData.title });
      if (exists) {
        skipped++;
        continue;
      }
      await Book.create(bookData);
      created++;
    }
    console.log(`✅ Sách: tạo mới ${created}, bỏ qua ${skipped} (đã tồn tại)`);

    console.log('\n🎉 Seed hoàn tất!');
  } catch (err) {
    console.error('❌ Lỗi seed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Đã đóng kết nối MongoDB');
  }
}

seed();

