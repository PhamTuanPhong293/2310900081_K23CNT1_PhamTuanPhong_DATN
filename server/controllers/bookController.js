import Book from '../models/Book.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { escapeRegex, isValidObjectId, toPositiveInt, toNonNegativeNum } from '../utils/validators.js';

/** GET /api/books — Tra cứu danh mục sách với bộ lọc, tìm kiếm và phân trang */
export async function getBooks(req, res, next) {
  try {
    const { search, category, minPrice, maxPrice, featured, sort } = req.query;

    const page = toPositiveInt(req.query.page, 1);
    const limit = Math.min(toPositiveInt(req.query.limit, 12), 50);
    const skip = (page - 1) * limit;

    const filter = {};

    // 1. Tìm kiếm theo tên sách hoặc tác giả (không phân biệt hoa thường)
    if (search && typeof search === 'string' && search.trim()) {
      const escaped = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { author: { $regex: escaped, $options: 'i' } },
      ];
    }

    // 2. Lọc theo thể loại
    if (category && typeof category === 'string' && category.trim()) {
      filter.category = category.trim();
    }

    // 3. Lọc theo khoảng giá
    const min = toNonNegativeNum(minPrice);
    const max = toNonNegativeNum(maxPrice);
    if (min !== null || max !== null) {
      filter.price = {};
      if (min !== null) filter.price.$gte = min;
      if (max !== null) filter.price.$lte = max;
    }

    // 4. Lọc sách nổi bật
    if (featured === 'true' || featured === true) {
      filter.isFeatured = true;
    }

    // 5. Sắp xếp
    let sortOption = { createdAt: -1 }; // Mặc định: newest
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };

    const [items, total] = await Promise.all([
      Book.find(filter).sort(sortOption).skip(skip).limit(limit),
      Book.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    sendSuccess(res, {
      items,
      page,
      limit,
      total,
      totalPages,
    });
  } catch (err) {
    next(err);
  }
}

/** GET /api/books/categories — Lấy danh sách thể loại sách hiện có */
export async function getCategories(req, res, next) {
  try {
    const categories = await Book.distinct('category');
    sendSuccess(res, categories.filter(Boolean));
  } catch (err) {
    next(err);
  }
}

/** GET /api/books/:id — Xem chi tiết một cuốn sách */
export async function getBookById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, 404, 'Không tìm thấy cuốn sách này');
    }

    const book = await Book.findById(id);
    if (!book) {
      return sendError(res, 404, 'Không tìm thấy cuốn sách này');
    }

    sendSuccess(res, book);
  } catch (err) {
    next(err);
  }
}

/** POST /api/books — Thêm sách mới (Chỉ dành cho Admin) */
export async function createBook(req, res, next) {
  try {
    const { title, author, category, price, stock, description, imageUrl, isFeatured } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return sendError(res, 400, 'Tên đầu sách là bắt buộc');
    }
    if (!author || typeof author !== 'string' || !author.trim()) {
      return sendError(res, 400, 'Tác giả sách là bắt buộc');
    }
    if (!category || typeof category !== 'string' || !category.trim()) {
      return sendError(res, 400, 'Thể loại sách là bắt buộc');
    }

    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      return sendError(res, 400, 'Giá bán phải là số và không được âm');
    }

    const numStock = Number(stock);
    if (!Number.isInteger(numStock) || numStock < 0) {
      return sendError(res, 400, 'Số lượng tồn kho phải là số nguyên không âm');
    }

    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      price: numPrice,
      stock: numStock,
      description: typeof description === 'string' ? description.trim() : '',
      imageUrl: typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : 'https://placehold.co/300x400?text=Book+Cover',
      isFeatured: Boolean(isFeatured),
    });

    sendSuccess(res, book, 201);
  } catch (err) {
    next(err);
  }
}

/** PUT /api/books/:id — Cập nhật thông tin sách (Chỉ dành cho Admin) */
export async function updateBook(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, 404, 'Không tìm thấy sách yêu cầu');
    }

    const updates = {};
    const { title, author, category, price, stock, description, imageUrl, isFeatured } = req.body;

    if (title !== undefined) {
      if (!title || typeof title !== 'string' || !title.trim()) {
        return sendError(res, 400, 'Tên sách không được rỗng');
      }
      updates.title = title.trim();
    }

    if (author !== undefined) {
      if (!author || typeof author !== 'string' || !author.trim()) {
        return sendError(res, 400, 'Tác giả không được rỗng');
      }
      updates.author = author.trim();
    }

    if (category !== undefined) {
      if (!category || typeof category !== 'string' || !category.trim()) {
        return sendError(res, 400, 'Thể loại không được rỗng');
      }
      updates.category = category.trim();
    }

    if (price !== undefined) {
      const numPrice = Number(price);
      if (!Number.isFinite(numPrice) || numPrice < 0) {
        return sendError(res, 400, 'Giá bán không hợp lệ');
      }
      updates.price = numPrice;
    }

    if (stock !== undefined) {
      const numStock = Number(stock);
      if (!Number.isInteger(numStock) || numStock < 0) {
        return sendError(res, 400, 'Tồn kho phải là số nguyên không âm');
      }
      updates.stock = numStock;
    }

    if (description !== undefined) updates.description = String(description).trim();
    if (imageUrl !== undefined) updates.imageUrl = String(imageUrl).trim();
    if (isFeatured !== undefined) updates.isFeatured = Boolean(isFeatured);

    const book = await Book.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!book) {
      return sendError(res, 404, 'Không tìm thấy sách yêu cầu');
    }

    sendSuccess(res, book);
  } catch (err) {
    next(err);
  }
}

/** DELETE /api/books/:id — Xóa sách (Chỉ dành cho Admin) */
export async function deleteBook(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, 404, 'Không tìm thấy sách yêu cầu');
    }

    const book = await Book.findByIdAndDelete(id);
    if (!book) {
      return sendError(res, 404, 'Không tìm thấy sách yêu cầu');
    }

    sendSuccess(res, { message: 'Đã xóa sách thành công' });
  } catch (err) {
    next(err);
  }
}

