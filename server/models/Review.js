import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Mã sách là bắt buộc'],
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Mã người dùng là bắt buộc'],
      index: true,
    },
    rating: {
      type: Number,
      required: [true, 'Số sao đánh giá là bắt buộc'],
      min: [1, 'Đánh giá tối thiểu 1 sao'],
      max: [5, 'Đánh giá tối đa 5 sao'],
      validate: {
        validator: Number.isInteger,
        message: 'Đánh giá phải là số nguyên từ 1 đến 5',
      },
    },
    comment: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Nội dung đánh giá không quá 1000 ký tự'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Một người dùng chỉ đánh giá 1 lần trên mỗi cuốn sách
reviewSchema.index({ bookId: 1, userId: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema);
export default Review;
