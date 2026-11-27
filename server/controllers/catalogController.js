import Author from '../models/Author.js';
import Category from '../models/Category.js';
import Book from '../models/Book.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { escapeRegex, isValidObjectId } from '../utils/validators.js';
import { AUTHOR_BIOS } from '../config/authorBios.js';

function makeSlug(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function syncCategoriesFromBooks() {
  const namesFromBooks = await Book.distinct('category');
  for (const name of namesFromBooks.filter(Boolean)) {
    let category = await Category.findOne({ name });
    if (!category) {
      const slug = `${makeSlug(name) || 'the-loai'}-${Date.now().toString(36)}`;
      category = await Category.create({ name, slug });
    }
    await Book.updateMany(
      { category: name, $or: [{ categoryId: null }, { categoryId: { $exists: false } }] },
      { $set: { categoryId: category._id } }
    );
  }
}

async function syncAuthorsFromBooks() {
  const namesFromBooks = await Book.distinct('author');
  for (const name of namesFromBooks.filter(Boolean)) {
    let author = await Author.findOne({ name });
    if (!author) {
      const slug = `${makeSlug(name) || 'tac-gia'}-${Date.now().toString(36)}`;
      author = await Author.create({ name, slug, bio: AUTHOR_BIOS[name] || '' });
    } else if (AUTHOR_BIOS[name] && !author.bio) {
      author.bio = AUTHOR_BIOS[name];
      await author.save();
    }
    await Book.updateMany(
      { author: name, $or: [{ authorId: null }, { authorId: { $exists: false } }] },
      { $set: { authorId: author._id } }
    );
  }
}

export async function listAdminCategories(req, res, next) {
  try {
    await syncCategoriesFromBooks();
    const [categories, counts] = await Promise.all([
      Category.find().select('name slug description imageUrl isActive').sort({ name: 1 }).lean(),
      Book.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);
    const countMap = new Map(counts.map((item) => [item._id, item.count]));
    sendSuccess(res, categories.map((category) => ({ ...category, bookCount: countMap.get(category.name) || 0 })));
  } catch (err) {
    next(err);
  }
}

export async function listAdminAuthors(req, res, next) {
  try {
    await syncAuthorsFromBooks();
    const [authors, counts] = await Promise.all([
      Author.find().select('name slug bio isActive').sort({ name: 1 }).lean(),
      Book.aggregate([{ $group: { _id: '$author', count: { $sum: 1 } } }]),
    ]);
    const countMap = new Map(counts.map((item) => [item._id, item.count]));
    sendSuccess(res, authors.map((author) => ({ ...author, isActive: author.isActive !== false, bookCount: countMap.get(author.name) || 0 })));
  } catch (err) {
    next(err);
  }
}

export async function createCatalogCategory(req, res, next) {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const imageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';

    if (!name) return sendError(res, 400, 'Vui lòng nhập tên thể loại');
    const existing = await Category.findOne({ name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } });
    if (existing?.isActive) return sendError(res, 409, 'Thể loại này đã tồn tại');

    if (existing) {
      existing.name = name;
      existing.description = description;
      existing.imageUrl = imageUrl;
      existing.isActive = true;
      await existing.save();
      return sendSuccess(res, existing);
    }

    const slug = `${makeSlug(name) || 'the-loai'}-${Date.now().toString(36)}`;
    const category = await Category.create({ name, slug, description, imageUrl });
    return sendSuccess(res, category, 201);
  } catch (err) {
    next(err);
  }
}

export async function createCatalogAuthor(req, res, next) {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim() : '';
    if (!name) return sendError(res, 400, 'Vui lòng nhập tên tác giả');

    const existing = await Author.findOne({ name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } });
    if (existing?.isActive !== false && existing) return sendError(res, 409, 'Tác giả này đã tồn tại');

    if (existing) {
      existing.name = name;
      existing.bio = bio;
      existing.isActive = true;
      await existing.save();
      return sendSuccess(res, existing);
    }

    const slug = `${makeSlug(name) || 'tac-gia'}-${Date.now().toString(36)}`;
    const author = await Author.create({ name, slug, bio });
    return sendSuccess(res, author, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateCatalogAuthor(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) return sendError(res, 404, 'Không tìm thấy tác giả');
    const author = await Author.findById(req.params.id);
    if (!author) return sendError(res, 404, 'Không tìm thấy tác giả');

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : author.name;
    const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim() : author.bio;
    if (!name) return sendError(res, 400, 'Vui lòng nhập tên tác giả');

    const duplicate = await Author.findOne({
      _id: { $ne: author._id },
      name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' },
    });
    if (duplicate) return sendError(res, 409, 'Đã có tác giả khác trùng tên này');

    const oldName = author.name;
    author.name = name;
    author.bio = bio;
    if (name !== oldName) author.slug = `${makeSlug(name) || 'tac-gia'}-${Date.now().toString(36)}`;
    if (typeof req.body?.isActive === 'boolean') author.isActive = req.body.isActive;
    await author.save();

    if (name !== oldName) {
      await Book.updateMany(
        { $or: [{ authorId: author._id }, { author: oldName }] },
        { $set: { author: name, authorId: author._id } }
      );
    }
    return sendSuccess(res, author);
  } catch (err) {
    next(err);
  }
}

export async function deleteCatalogAuthor(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) return sendError(res, 404, 'Không tìm thấy tác giả');
    const author = await Author.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: false } },
      { new: true }
    );
    if (!author) return sendError(res, 404, 'Không tìm thấy tác giả');
    return sendSuccess(res, author);
  } catch (err) {
    next(err);
  }
}

export async function updateCatalogCategory(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) return sendError(res, 404, 'Không tìm thấy thể loại');
    const category = await Category.findById(req.params.id);
    if (!category) return sendError(res, 404, 'Không tìm thấy thể loại');

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : category.name;
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : category.description;
    const imageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : category.imageUrl;
    if (!name) return sendError(res, 400, 'Vui lòng nhập tên thể loại');

    const duplicate = await Category.findOne({
      _id: { $ne: category._id },
      name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' },
    });
    if (duplicate) return sendError(res, 409, 'Đã có thể loại khác trùng tên này');

    const oldName = category.name;
    category.name = name;
    category.description = description;
    category.imageUrl = imageUrl;
    if (name !== oldName) category.slug = `${makeSlug(name) || 'the-loai'}-${Date.now().toString(36)}`;
    if (typeof req.body?.isActive === 'boolean') category.isActive = req.body.isActive;
    await category.save();

    if (name !== oldName) {
      await Book.updateMany(
        { $or: [{ categoryId: category._id }, { category: oldName }] },
        { $set: { category: name, categoryId: category._id } }
      );
    }
    return sendSuccess(res, category);
  } catch (err) {
    next(err);
  }
}

export async function deleteCatalogCategory(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) return sendError(res, 404, 'Không tìm thấy thể loại');
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: false } },
      { new: true }
    );
    if (!category) return sendError(res, 404, 'Không tìm thấy thể loại');
    return sendSuccess(res, category);
  } catch (err) {
    next(err);
  }
}

export async function listAuthors(req, res, next) {
  try {
    await syncAuthorsFromBooks();
    const [authors, counts] = await Promise.all([
      Author.find({ isActive: { $ne: false } }).select('name slug bio avatarUrl').sort({ name: 1 }).lean(),
      Book.aggregate([{ $group: { _id: '$author', count: { $sum: 1 } } }]),
    ]);
    const countMap = new Map(counts.map((item) => [item._id, item.count]));
    sendSuccess(res, authors.map((author) => ({ ...author, bookCount: countMap.get(author.name) || 0 })));
  } catch (err) { next(err); }
}

export async function listCatalogCategories(req, res, next) {
  try {
    await syncCategoriesFromBooks();
    const [categories, legacyNames, allCategories] = await Promise.all([
      Category.find({ isActive: true }).select('name slug description imageUrl').sort({ name: 1 }).lean(),
      Book.distinct('category'),
      Category.find().select('name -_id').lean(),
    ]);
    const known = new Set(allCategories.map((category) => category.name));
    const counts = await Book.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
    const countMap = new Map(counts.map((item) => [item._id, item.count]));
    sendSuccess(res, [
      ...categories.map((category) => ({ ...category, bookCount: countMap.get(category.name) || 0 })),
      ...legacyNames.filter((name) => name && !known.has(name)).map((name) => ({ name, slug: '', description: '', bookCount: countMap.get(name) || 0 })),
    ]);
  } catch (err) { next(err); }
}
