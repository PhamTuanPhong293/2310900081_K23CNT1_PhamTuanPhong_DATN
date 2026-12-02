import 'dotenv/config';
import mongoose from 'mongoose';
import Book from '../models/Book.js';
import Author from '../models/Author.js';
import Category from '../models/Category.js';
import { VERIFIED_BOOK_SPECS } from '../config/verifiedBookSpecs.js';

const additions = [
  { title: 'Người Giàu Nhất Thành Babylon', author: 'George S. Clason', category: 'Kinh tế', price: 119000, stock: 25, description: 'Những câu chuyện ngụ ngôn về tiết kiệm, thoát nợ, đầu tư khôn ngoan và xây dựng sự thịnh vượng bền vững.', imageUrl: 'https://placehold.co/300x400?text=Babylon', tags: ['tai-chinh-ca-nhan', 'kinh-dien'] },
  { title: 'Tâm Lý Học Về Tiền', author: 'Morgan Housel', category: 'Kinh tế', price: 239000, stock: 25, description: '19 câu chuyện giúp hiểu cách tâm lý và hành vi ảnh hưởng tới các quyết định tiền bạc, rủi ro và hạnh phúc.', imageUrl: 'https://placehold.co/300x400?text=Money', tags: ['tai-chinh-ca-nhan', 'tam-ly'] },
  { title: 'Kỹ Năng Phát Triển Bản Thân', author: 'Kwon Min Chang', category: 'Kỹ năng', price: 145000, stock: 25, description: 'Gợi ý thực tế về tư duy, quan hệ, thành công và cách ứng xử để vượt qua khó khăn và sống tích cực hơn.', imageUrl: 'https://placehold.co/300x400?text=Personal+Growth', tags: ['phat-trien-ban-than', 'ky-nang-song'] },
  { title: 'Tuyên Ngôn Của Người Anh Hùng Đời Thường', author: 'Robin Sharma', category: 'Kỹ năng', price: 190000, stock: 25, description: 'Những bài học và phương pháp xây dựng thói quen, phát huy tiềm năng và sống có mục đích trong đời sống thường ngày.', imageUrl: 'https://placehold.co/300x400?text=Everyday+Hero', tags: ['phat-trien-ban-than', 'truyen-cam-hung'] },
  { title: 'AI 2041: 10 Viễn Cảnh Cho Tương Lai', author: 'Kai-Fu Lee, Chen Qiufan', category: 'Trí tuệ nhân tạo', price: 298000, stock: 20, description: 'Mười câu chuyện giả tưởng đi cùng phân tích về những cách trí tuệ nhân tạo có thể định hình cuộc sống trong tương lai.', imageUrl: 'https://placehold.co/300x400?text=AI+2041', isFeatured: true, tags: ['tri-tue-nhan-tao', 'cong-nghe'] },
  { title: 'AI - Trí Tuệ Nhân Tạo: 101 Điều Cần Biết Về Tương Lai', author: 'Lasse Rouhiainen', category: 'Trí tuệ nhân tạo', price: 125000, stock: 20, description: 'Cuốn sách giới thiệu những khái niệm nền tảng về trí tuệ nhân tạo và cách công nghệ này đang dần hiện diện trong cuộc sống. Qua các ví dụ gần gũi về công việc, giao thông và sinh hoạt hằng ngày, tác giả giúp người đọc hình dung AI có thể thay đổi cách chúng ta học tập, làm việc và đưa ra quyết định ra sao. Sách cũng gợi mở những cơ hội, thách thức và vấn đề cần cân nhắc khi AI tiếp tục phát triển, phù hợp với độc giả muốn tìm hiểu chủ đề mà chưa cần nền tảng kỹ thuật chuyên sâu.', imageUrl: 'https://placehold.co/300x400?text=AI+101', tags: ['tri-tue-nhan-tao', 'cong-nghe'] },
  { title: 'Cho Tôi Xin Một Vé Đi Tuổi Thơ', author: 'Nguyễn Nhật Ánh', category: 'Văn học', price: 90000, stock: 30, description: 'Câu chuyện hóm hỉnh và giàu hoài niệm về tình bạn, trò chơi và thế giới tuổi thơ qua góc nhìn của bốn đứa trẻ.', imageUrl: 'https://placehold.co/300x400?text=Ticket+to+Childhood', tags: ['van-hoc-viet-nam', 'tuoi-tho'] },
  { title: 'Cây Cam Ngọt Của Tôi', author: 'José Mauro de Vasconcelos', category: 'Văn học', price: 125000, stock: 30, description: 'Tiểu thuyết giàu cảm xúc về cậu bé Zezé, hành trình trưởng thành, nỗi đau và tình yêu thương.', imageUrl: 'https://placehold.co/300x400?text=My+Sweet+Orange+Tree', tags: ['tieu-thuyet', 'van-hoc-nuoc-ngoai'] },
];

function slugify(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
}

async function addRequestedBooks() {
  if (!process.env.MONGO_URI) throw new Error('Thiếu MONGO_URI trong file .env');
  await mongoose.connect(process.env.MONGO_URI);
  let created = 0;
  let skipped = 0;

  try {
    for (const item of additions) {
      if (await Book.exists({ title: item.title })) {
        skipped += 1;
        console.log(`Đã có, bỏ qua: ${item.title}`);
        continue;
      }

      const author = await Author.findOneAndUpdate(
        { name: item.author },
        { $setOnInsert: { name: item.author, slug: slugify(item.author), bio: '', avatarUrl: '' } },
        { upsert: true, new: true }
      );
      const categorySlug = slugify(item.category);
      const categoryFields = { name: item.category, slug: categorySlug, description: item.category === 'Trí tuệ nhân tạo' ? 'Sách nhập môn và ứng dụng trí tuệ nhân tạo' : '' };
      if (item.category === 'Trí tuệ nhân tạo') {
        const parent = await Category.findOne({ name: 'Lập trình' });
        if (parent) categoryFields.parentId = parent._id;
      }
      const category = await Category.findOneAndUpdate(
        { name: item.category },
        { $setOnInsert: categoryFields },
        { upsert: true, new: true }
      );

      await Book.create({
        ...item,
        ...VERIFIED_BOOK_SPECS[item.title],
        authorId: author._id,
        categoryId: category._id,
        originalPrice: null,
        discountPercent: 0,
        ratingAvg: 0,
        ratingCount: 0,
        soldCount: 0,
        isActive: true,
      });
      created += 1;
      console.log(`Đã thêm: ${item.title}`);
    }

    console.log(`Hoàn tất: thêm ${created}, bỏ qua ${skipped} sách đã có.`);
  } finally {
    await mongoose.disconnect();
  }
}

addRequestedBooks().catch((error) => {
  console.error(`Không thể thêm sách: ${error.message}`);
  process.exitCode = 1;
});
