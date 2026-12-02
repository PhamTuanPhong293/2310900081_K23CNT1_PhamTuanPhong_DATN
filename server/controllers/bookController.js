import Book from '../models/Book.js';
import Author from '../models/Author.js';
import Category from '../models/Category.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { escapeRegex, isValidObjectId, toPositiveInt, toNonNegativeNum } from '../utils/validators.js';

function makeSlug(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function normalizeBookImages(images) {
  if (!Array.isArray(images)) return [];
  return [...new Set(images.filter((image) => typeof image === 'string').map((image) => image.trim()).filter(Boolean))].slice(0, 30);
}

async function ensureAuthorAndCategory(authorName, categoryName) {
  const [author, category] = await Promise.all([
    Author.findOneAndUpdate(
      { name: authorName },
      { $setOnInsert: { name: authorName, slug: `${makeSlug(authorName)}-${Date.now().toString(36)}` } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ),
    Category.findOneAndUpdate(
      { name: categoryName },
      {
        $setOnInsert: {
          name: categoryName,
          slug: `${makeSlug(categoryName)}-${Date.now().toString(36)}`,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ),
  ]);
  return { authorId: author._id, categoryId: category._id };
}

/** GET /api/books — Tra cứu danh mục sách với bộ lọc, tìm kiếm và phân trang */
export async function getBooks(req, res, next) {
  try {
    const { search, category, seriesTitle, minPrice, maxPrice, featured, discounted, sort } = req.query;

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
    if (seriesTitle && typeof seriesTitle === 'string' && seriesTitle.trim()) {
      filter.seriesTitle = seriesTitle.trim();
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

    if (discounted === 'true' || discounted === true) {
      filter.stock = { $gt: 0 };
      filter.$expr = { $gt: ['$originalPrice', '$price'] };
    }

    // 5. Sắp xếp
    let sortOption = { createdAt: -1 }; // Mặc định: newest
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'discount_desc') sortOption = { discountPercent: -1, createdAt: -1 };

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
    const [managedCategories, legacyCategories] = await Promise.all([
      Category.find().select('name isActive -_id').lean(),
      Book.distinct('category'),
    ]);
    const inactiveNames = new Set(managedCategories.filter((category) => !category.isActive).map((category) => category.name));
    const categories = new Set([
      ...managedCategories.filter((category) => category.isActive).map((category) => category.name),
      ...legacyCategories.filter((name) => name && !inactiveNames.has(name)),
    ]);
    sendSuccess(res, [...categories].sort((a, b) => a.localeCompare(b, 'vi')));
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
    const {
      title, author, category, price, originalPrice, stock, description, imageUrl, isFeatured,
      seriesTitle, volumeNumber, isbn, publisher, pages, publishedYear, language, coverType, images,
    } = req.body;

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

    const numOriginalPrice = originalPrice === '' || originalPrice == null ? null : Number(originalPrice);
    if (numOriginalPrice !== null && (!Number.isFinite(numOriginalPrice) || numOriginalPrice < numPrice)) {
      return sendError(res, 400, 'Giá gốc phải lớn hơn hoặc bằng giá bán');
    }

    const numStock = Number(stock);
    if (!Number.isInteger(numStock) || numStock < 0) {
      return sendError(res, 400, 'Số lượng tồn kho phải là số nguyên không âm');
    }

    const references = await ensureAuthorAndCategory(author.trim(), category.trim());
    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      ...references,
      seriesTitle: typeof seriesTitle === 'string' ? seriesTitle.trim() : '',
      volumeNumber: volumeNumber === '' || volumeNumber == null ? null : Number(volumeNumber),
      isbn: typeof isbn === 'string' ? isbn.trim() : '',
      publisher: typeof publisher === 'string' ? publisher.trim() : '',
      pages: pages === '' || pages == null ? null : Number(pages),
      publishedYear: publishedYear === '' || publishedYear == null ? null : Number(publishedYear),
      language: typeof language === 'string' && language.trim() ? language.trim() : 'Tiếng Việt',
      coverType: typeof coverType === 'string' ? coverType.trim() : '',
      price: numPrice,
      originalPrice: numOriginalPrice,
      discountPercent: numOriginalPrice > numPrice ? Math.round((1 - numPrice / numOriginalPrice) * 100) : 0,
      stock: numStock,
      description: typeof description === 'string' ? description.trim() : '',
      imageUrl: typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : 'https://placehold.co/300x400?text=Book+Cover',
      images: normalizeBookImages(images),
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
    const {
      title, author, category, price, originalPrice, stock, description, imageUrl, isFeatured,
      seriesTitle, volumeNumber, isbn, publisher, pages, publishedYear, language, coverType, images,
    } = req.body;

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

    if (author !== undefined || category !== undefined) {
      const currentBook = await Book.findById(id).select('author category');
      if (!currentBook) return sendError(res, 404, 'Không tìm thấy sách yêu cầu');
      const references = await ensureAuthorAndCategory(
        updates.author ?? currentBook.author,
        updates.category ?? currentBook.category
      );
      Object.assign(updates, references);
    }

    if (price !== undefined) {
      const numPrice = Number(price);
      if (!Number.isFinite(numPrice) || numPrice < 0) {
        return sendError(res, 400, 'Giá bán không hợp lệ');
      }
      updates.price = numPrice;
    }

    if (originalPrice !== undefined) {
      const numOriginalPrice = originalPrice === '' || originalPrice == null ? null : Number(originalPrice);
      if (numOriginalPrice !== null && (!Number.isFinite(numOriginalPrice) || numOriginalPrice < 0)) {
        return sendError(res, 400, 'Giá gốc không hợp lệ');
      }
      updates.originalPrice = numOriginalPrice;
    }

    if (price !== undefined || originalPrice !== undefined) {
      const currentBook = await Book.findById(id).select('price originalPrice');
      if (!currentBook) return sendError(res, 404, 'Không tìm thấy sách yêu cầu');
      const effectivePrice = updates.price ?? currentBook.price;
      const effectiveOriginalPrice = Object.prototype.hasOwnProperty.call(updates, 'originalPrice')
        ? updates.originalPrice
        : currentBook.originalPrice;
      if (effectiveOriginalPrice !== null && effectiveOriginalPrice !== undefined && effectiveOriginalPrice < effectivePrice) {
        return sendError(res, 400, 'Giá gốc phải lớn hơn hoặc bằng giá bán');
      }
      updates.discountPercent = effectiveOriginalPrice > effectivePrice
        ? Math.round((1 - effectivePrice / effectiveOriginalPrice) * 100)
        : 0;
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
    if (images !== undefined) {
      if (!Array.isArray(images) || images.some((image) => typeof image !== 'string')) {
        return sendError(res, 400, 'Danh sách ảnh không hợp lệ');
      }
      updates.images = normalizeBookImages(images);
    }
    if (isFeatured !== undefined) updates.isFeatured = Boolean(isFeatured);
    if (seriesTitle !== undefined) updates.seriesTitle = String(seriesTitle).trim();
    if (volumeNumber !== undefined) {
      const value = volumeNumber === '' || volumeNumber == null ? null : Number(volumeNumber);
      if (value !== null && (!Number.isInteger(value) || value < 1)) {
        return sendError(res, 400, 'Số tập phải là số nguyên dương');
      }
      updates.volumeNumber = value;
    }
    if (isbn !== undefined) updates.isbn = String(isbn).trim();
    if (publisher !== undefined) updates.publisher = String(publisher).trim();
    if (pages !== undefined) {
      const value = pages === '' || pages == null ? null : Number(pages);
      if (value !== null && (!Number.isInteger(value) || value < 1)) {
        return sendError(res, 400, 'Số trang phải là số nguyên dương');
      }
      updates.pages = value;
    }
    if (publishedYear !== undefined) {
      const value = publishedYear === '' || publishedYear == null ? null : Number(publishedYear);
      if (value !== null && (!Number.isInteger(value) || value < 0)) {
        return sendError(res, 400, 'Năm xuất bản không hợp lệ');
      }
      updates.publishedYear = value;
    }
    if (language !== undefined) updates.language = String(language).trim();
    if (coverType !== undefined) updates.coverType = String(coverType).trim();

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

