import mongoose from 'mongoose';

const todoSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Khóa ngoại tham chiếu người dùng (userId) là bắt buộc'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Nội dung hoặc tên công việc là bắt buộc'],
      trim: true,
      maxlength: [200, 'Tên công việc không được vượt quá 200 ký tự'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    bookTitle: {
      type: String,
      trim: true,
      default: '',
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'In-progress', 'Done'],
        message: 'Trạng thái công việc chỉ nhận: Pending, In-progress hoặc Done',
      },
      default: 'Pending',
      index: true,
    },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    dueDate: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Chỉ mục kết hợp lấy danh sách công việc của người dùng theo thời gian mới nhất
todoSchema.index({ userId: 1, createdAt: -1 });

const Todo = mongoose.model('Todo', todoSchema);
export default Todo;
