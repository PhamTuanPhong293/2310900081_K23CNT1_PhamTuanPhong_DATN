import mongoose from 'mongoose';

/** Kết nối tới MongoDB */
export async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB đã kết nối: ${conn.connection.host}`);
  } catch (err) {
    console.error(`❌ Lỗi kết nối MongoDB: ${err.message}`);
    process.exit(1);
  }
}

