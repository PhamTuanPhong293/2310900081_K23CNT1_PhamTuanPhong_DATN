import mongoose from 'mongoose';

// Hàm hỗ trợ tạo slug tiếng Việt không dấu chuẩn SEO
function slugify(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tên đầu sách là bắt buộc'],
      trim: true,
      maxlength: [250, 'Tên sách không được vượt quá 250 ký tự'],
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    author: {
      type: String,
      required: [true, 'Tác giả sách là bắt buộc'],
      trim: true,
      maxlength: [150, 'Tên tác giả không được vượt quá 150 ký tự'],
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Author',
      default: null,
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Thể loại sách là bắt buộc'],
      trim: true,
      index: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      index: true,
    },
    seriesTitle: {
      type: String,
      trim: true,
      default: '',
      index: true,
    },
    volumeNumber: {
      type: Number,
      min: 1,
      default: null,
      validate: {
        validator: (value) => value === null || Number.isInteger(value),
        message: 'Số tập phải là số nguyên dương',
      },
    },
    price: {
      type: Number,
      required: [true, 'Giá bán sách là bắt buộc'],
      min: [0, 'Giá bán không được âm'],
    },
    originalPrice: {
      type: Number,
      min: [0, 'Giá gốc không được âm'],
      default: null,
    },
    discountPercent: {
      type: Number,
      min: [0, 'Phần trăm giảm không được âm'],
      max: [100, 'Phần trăm giảm tối đa 100%'],
      default: 0,
    },
    stock: {
      type: Number,
      required: [true, 'Số lượng tồn kho là bắt buộc'],
      min: [0, 'Số lượng tồn kho không được âm'],
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Số lượng tồn kho phải là số nguyên',
      },
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    imageUrl: {
      type: String,
      default: 'https://placehold.co/300x400?text=Book+Cover',
    },
    images: {
      type: [String],
      default: [],
    },
    previewImages: {
      type: [String],
      default: [],
      select: false,
    },
    isbn: {
      type: String,
      trim: true,
      default: '',
    },
    publisher: {
      type: String,
      trim: true,
      default: '',
    },
    publishedYear: {
      type: Number,
      default: null,
    },
    pages: {
      type: Number,
      default: null,
    },
    coverType: {
      type: String,
      trim: true,
      default: '',
    },
    dimensions: {
      type: String,
      trim: true,
      default: '',
    },
    language: {
      type: String,
      default: 'Tiếng Việt',
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    ratingAvg: {
      type: Number,
      default: 5,
      min: [0, 'Điểm đánh giá tối thiểu 0'],
      max: [5, 'Điểm đánh giá tối đa 5'],
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    soldCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Tự động sinh slug nếu chưa có trước khi lưu
bookSchema.pre('save', function (next) {
  if (!this.slug && this.title) {
    this.slug = `${slugify(this.title)}-${Date.now().toString(36)}`;
  }
  next();
});

// Đánh chỉ mục Text Index hợp nhất (Compound Text Index) hỗ trợ Full-text search và AI Chatbot context
bookSchema.index(
  {
    title: 'text',
    author: 'text',
    category: 'text',
    description: 'text',
  },
  {
    weights: {
      title: 5,
      author: 3,
      category: 2,
      description: 1,
    },
    name: 'BookTextSearchIndex',
    default_language: 'none',
    language_override: 'none',
  }
);

// Chỉ mục đơn và phức hợp hỗ trợ lọc theo giá, sắp xếp ngày tạo, lượt bán
bookSchema.index({ price: 1 });
bookSchema.index({ createdAt: -1 });
bookSchema.index({ soldCount: -1 });

const Book = mongoose.model('Book', bookSchema);
export default Book;
