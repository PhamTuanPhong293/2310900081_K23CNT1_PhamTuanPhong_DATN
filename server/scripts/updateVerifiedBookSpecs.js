import 'dotenv/config';
import mongoose from 'mongoose';
import Book from '../models/Book.js';
import { VERIFIED_BOOK_SPECS } from '../config/verifiedBookSpecs.js';

async function updateVerifiedBookSpecs() {
  if (!process.env.MONGO_URI) {
    throw new Error('Thiếu MONGO_URI trong file .env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  let updated = 0;
  const missing = [];

  try {
    for (const [title, specs] of Object.entries(VERIFIED_BOOK_SPECS)) {
      const book = await Book.findOneAndUpdate({ title }, { $set: specs }, { new: true });
      if (book) {
        updated += 1;
        console.log(`Đã cập nhật thông số: ${title}`);
      } else {
        missing.push(title);
      }
    }

    console.log(`Hoàn tất: ${updated}/${Object.keys(VERIFIED_BOOK_SPECS).length} sách đã cập nhật.`);
    if (missing.length) {
      console.log(`Không tìm thấy trong cơ sở dữ liệu: ${missing.join('; ')}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

updateVerifiedBookSpecs().catch((error) => {
  console.error(`Không thể cập nhật thông số sách: ${error.message}`);
  process.exitCode = 1;
});
