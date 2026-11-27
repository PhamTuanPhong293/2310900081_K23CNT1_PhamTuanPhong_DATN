import 'dotenv/config';
import mongoose from 'mongoose';
import Book from '../models/Book.js';
import { VERIFIED_BOOK_SPECS } from '../config/verifiedBookSpecs.js';

const coverImages = Object.fromEntries(
  Object.entries(VERIFIED_BOOK_SPECS)
    .filter(([, specs]) => specs.imageUrl)
    .map(([title, specs]) => [title, specs.imageUrl])
);

async function updateBookCoverImages() {
  if (!process.env.MONGO_URI) throw new Error('Thiếu MONGO_URI trong file .env');
  await mongoose.connect(process.env.MONGO_URI);
  let updated = 0;
  const missing = [];

  try {
    for (const [title, imageUrl] of Object.entries(coverImages)) {
      const result = await Book.updateOne({ title }, { $set: { imageUrl } });
      if (result.matchedCount) {
        updated += 1;
        console.log(`Đã gắn ảnh bìa: ${title}`);
      } else {
        missing.push(title);
      }
    }
    console.log(`Hoàn tất: cập nhật ảnh cho ${updated}/${Object.keys(coverImages).length} sách.`);
    if (missing.length) console.log(`Chưa có sách trong cơ sở dữ liệu: ${missing.join('; ')}`);
  } finally {
    await mongoose.disconnect();
  }
}

updateBookCoverImages().catch((error) => {
  console.error(`Không thể cập nhật ảnh bìa: ${error.message}`);
  process.exitCode = 1;
});
