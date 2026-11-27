import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Mã sách (bookId) là bắt buộc'],
    },
    title: {
      type: String,
      required: [true, 'Tên sách là bắt buộc'],
      trim: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    quantity: {
      type: Number,
      required: [true, 'Số lượng mua là bắt buộc'],
      min: [1, 'Số lượng tối thiểu phải từ 1 cuốn trở lên'],
      validate: {
        validator: Number.isInteger,
        message: 'Số lượng mua phải là số nguyên',
      },
    },
    price: {
      type: Number,
      required: [true, 'Đơn giá thời điểm mua là bắt buộc'],
      min: [0, 'Đơn giá không được âm'],
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderCode: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Khóa ngoại tham chiếu người dùng (userId) là bắt buộc'],
      index: true,
    },
    items: {
      type: [orderItemSchema],
      required: [true, 'Danh sách sản phẩm mua không được để trống'],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'Đơn hàng phải chứa ít nhất một sản phẩm',
      },
    },
    subtotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    shippingFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    couponCode: {
      type: String,
      default: '',
      trim: true,
    },
    totalAmount: {
      type: Number,
      required: [true, 'Tổng giá trị đơn hàng là bắt buộc'],
      min: [0, 'Tổng giá trị đơn hàng không được âm'],
    },
    shippingAddress: {
      fullName: {
        type: String,
        required: [true, 'Họ tên người nhận hàng là bắt buộc'],
        trim: true,
      },
      phone: {
        type: String,
        required: [true, 'Số điện thoại liên hệ nhận hàng là bắt buộc'],
        trim: true,
      },
      address: {
        type: String,
        required: [true, 'Địa chỉ chi tiết nhận hàng là bắt buộc'],
        trim: true,
      },
      city: {
        type: String,
        trim: true,
        default: '',
      },
      district: {
        type: String,
        trim: true,
        default: '',
      },
      ward: {
        type: String,
        trim: true,
        default: '',
      },
    },
    paymentMethod: {
      type: String,
      enum: {
        values: ['COD', 'Online', 'cod', 'vnpay', 'momo', 'bank'],
        message: 'Phương thức thanh toán không hợp lệ',
      },
      default: 'COD',
    },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Paid', 'Refunded'],
      default: 'Unpaid',
    },
    status: {
      type: String,
      enum: {
        values: [
          'Pending',
          'Processing',
          'Delivered',
          'Cancelled',
          'pending',
          'confirmed',
          'shipping',
          'delivered',
          'cancelled',
        ],
        message: 'Trạng thái đơn hàng không hợp lệ',
      },
      default: 'Pending',
      index: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        at: { type: Date, default: Date.now },
      },
    ],
    deliveredAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Tự động tạo mã orderCode dễ đọc nếu chưa có trước khi lưu.
// Dùng 6 ký tự ngẫu nhiên (chữ và số) vì 3 chữ số dễ trùng khi có khoảng 40 đơn trong một ngày,
// và orderCode có unique index nên trùng sẽ làm đặt hàng thất bại.
orderSchema.pre('save', function (next) {
  if (!this.orderCode) {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0');
    this.orderCode = `ORD-${dateStr}-${random}`;
  }
  if (this.isNew && (!this.statusHistory || this.statusHistory.length === 0)) {
    this.statusHistory = [{ status: this.status || 'Pending', at: new Date() }];
  }
  next();
});

// Chỉ mục kết hợp tra cứu lịch sử đơn hàng của người dùng theo thời gian mới nhất
orderSchema.index({ userId: 1, createdAt: -1 });

const Order = mongoose.model('Order', orderSchema);
export default Order;
