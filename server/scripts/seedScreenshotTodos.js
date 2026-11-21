import 'dotenv/config';
import mongoose from 'mongoose';
import Todo from '../models/Todo.js';
import User from '../models/User.js';

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const users = await User.find({});

  for (const u of users) {
    await Todo.deleteMany({ userId: u._id });
    await Todo.create([
      {
        userId: u._id,
        title: 'Đọc Chương 1-3: "Hiệu ứng lãi kép của thói quen"',
        bookTitle: 'Atomic Habits',
        dueDate: new Date('2026-11-11'),
        priority: 'High',
        status: 'Pending',
      },
      {
        userId: u._id,
        title: 'Thực hành Refactor hàm trong dự án theo Clean Code',
        bookTitle: 'Clean Code',
        dueDate: new Date('2026-11-12'),
        priority: 'Medium',
        status: 'Done',
      },
      {
        userId: u._id,
        title: 'Ghi chép 3 bài học tâm đắc từ "Tâm Lý Học Về Tiền"',
        bookTitle: 'Tâm Lý Học Về Tiền',
        dueDate: new Date('2026-11-14'),
        priority: 'Low',
        status: 'Pending',
      },
    ]);
  }

  console.log('✅ Đã nạp thành công 3 mục tiêu đọc sách chuẩn 100% theo ảnh giao diện mẫu!');
  await mongoose.connection.close();
}

seed().catch(console.error);

