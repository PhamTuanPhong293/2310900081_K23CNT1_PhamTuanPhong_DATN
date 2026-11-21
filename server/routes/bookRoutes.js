import {
  getBooks,
  getCategories,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} from '../controllers/bookController.js';
import {
  getBookReviews,
  createOrUpdateReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/roleMiddleware.js';

export function registerBookRoutes(router) {
  // 1. Công khai: Lấy danh sách sách
  router.get('/api/books', getBooks);

  // 2. Công khai: Lấy danh mục thể loại (Đăng ký TRƯỚC /api/books/:id để tránh trùng khớp tham số)
  router.get('/api/books/categories', getCategories);

  // 3. Đánh giá sách (Review)
  router.get('/api/books/:id/reviews', getBookReviews);
  router.post('/api/books/:id/reviews', protect, createOrUpdateReview);

  // 4. Công khai: Chi tiết sách theo id
  router.get('/api/books/:id', getBookById);

  // 5. Quyền Quản trị viên (Admin): Thêm, Sửa, Xóa sách
  router.post('/api/books', protect, requireAdmin, createBook);
  router.put('/api/books/:id', protect, requireAdmin, updateBook);
  router.delete('/api/books/:id', protect, requireAdmin, deleteBook);
}

