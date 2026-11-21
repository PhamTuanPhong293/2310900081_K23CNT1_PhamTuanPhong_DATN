import Review from '../models/Review.js';
import Book from '../models/Book.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { isValidObjectId } from '../utils/validators.js';

/**
 * GET /api/books/:id/reviews
 * Lấy danh sách đánh giá của một cuốn sách
 */
export async function getBookReviews(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, 404, 'Mã sách không hợp lệ');
    }

    const reviews = await Review.find({ bookId: id })
      .populate('userId', 'fullName avatarUrl email')
      .sort({ createdAt: -1 });

    sendSuccess(res, reviews);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/books/:id/reviews
 * Gửi đánh giá mới hoặc cập nhật đánh giá đã có của người dùng cho cuốn sách
 */
export async function createOrUpdateReview(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, 404, 'Mã sách không hợp lệ');
    }

    const book = await Book.findById(id);
    if (!book) {
      return sendError(res, 404, 'Không tìm thấy cuốn sách này');
    }

    const { rating, comment } = req.body;
    const numRating = Number(rating);

    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return sendError(res, 400, 'Số sao đánh giá phải là số nguyên từ 1 đến 5 sao');
    }

    const cleanComment = typeof comment === 'string' ? comment.trim() : '';

    // Cập nhật nếu đã đánh giá, hoặc tạo mới nếu chưa
    const review = await Review.findOneAndUpdate(
      { bookId: id, userId: req.user._id },
      {
        rating: numRating,
        comment: cleanComment,
      },
      { new: true, upsert: true, runValidators: true }
    ).populate('userId', 'fullName avatarUrl email');

    // Tính lại điểm trung bình và số lượng đánh giá cho Book
    const stats = await Review.aggregate([
      { $match: { bookId: book._id } },
      {
        $group: {
          _id: '$bookId',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    const avg = stats.length > 0 ? Math.round(stats[0].avgRating * 10) / 10 : numRating;
    const count = stats.length > 0 ? stats[0].count : 1;

    await Book.findByIdAndUpdate(id, {
      ratingAvg: avg,
      ratingCount: count,
    });

    sendSuccess(res, review, 201);
  } catch (err) {
    next(err);
  }
}
