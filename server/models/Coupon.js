import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Mã giảm giá là bắt buộc'],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    discountType: {
      type: String,
      enum: ['percent', 'fixed'],
      default: 'percent',
    },
    value: {
      type: Number,
      required: [true, 'Giá trị giảm là bắt buộc'],
      min: [0, 'Giá trị giảm không được âm'],
    },
    minOrderAmount: {
      type: Number,
      default: 0,
      min: [0, 'Giá trị đơn tối thiểu không được âm'],
    },
    maxUses: {
      type: Number,
      default: 100,
      min: [1, 'Số lượt sử dụng tối thiểu là 1'],
    },
    usedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: [true, 'Ngày hết hạn mã giảm giá là bắt buộc'],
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

const Coupon = mongoose.model('Coupon', couponSchema);
export default Coupon;
