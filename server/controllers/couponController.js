import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { isValidObjectId } from '../utils/validators.js';

function normalizeCouponInput(input = {}) {
  const code = String(input.code || '').trim().toUpperCase();
  const discountType = input.discountType === 'fixed' ? 'fixed' : 'percent';
  const value = Number(input.value);
  const minOrderAmount = Number(input.minOrderAmount || 0);
  const maxUses = Number(input.maxUses || 1);
  const endDate = new Date(input.endDate);
  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return { error: 'Mã giảm giá cần từ 3 đến 30 ký tự A-Z, 0-9, _ hoặc -' };
  if (!Number.isFinite(value) || value <= 0 || (discountType === 'percent' && value > 100)) return { error: 'Giá trị giảm giá không hợp lệ' };
  if (!Number.isFinite(minOrderAmount) || minOrderAmount < 0 || !Number.isInteger(maxUses) || maxUses < 1) return { error: 'Đơn tối thiểu hoặc số lượt dùng không hợp lệ' };
  if (Number.isNaN(endDate.getTime())) return { error: 'Ngày hết hạn không hợp lệ' };
  return { data: { code, discountType, value, minOrderAmount, maxUses, endDate, startDate: input.startDate ? new Date(input.startDate) : new Date(), isActive: input.isActive !== false } };
}

export async function listCoupons(req, res, next) {
  try {
    sendSuccess(res, await Coupon.find().sort({ createdAt: -1 }));
  } catch (err) { next(err); }
}

export async function listAvailableCoupons(req, res, next) {
  try {
    const now = new Date();
    const coupons = await Coupon.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
      $expr: { $lt: ['$usedCount', '$maxUses'] },
    })
      .select('code discountType value minOrderAmount endDate')
      .sort({ createdAt: -1 });
    sendSuccess(res, coupons);
  } catch (err) {
    next(err);
  }
}

export async function createCoupon(req, res, next) {
  try {
    const parsed = normalizeCouponInput(req.body);
    if (parsed.error) return sendError(res, 400, parsed.error);
    if (await Coupon.exists({ code: parsed.data.code })) return sendError(res, 409, 'Mã giảm giá đã tồn tại');
    sendSuccess(res, await Coupon.create(parsed.data), 201);
  } catch (err) { next(err); }
}

export async function updateCoupon(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) return sendError(res, 404, 'Không tìm thấy mã giảm giá');
    const parsed = normalizeCouponInput(req.body);
    if (parsed.error) return sendError(res, 400, parsed.error);
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true });
    if (!coupon) return sendError(res, 404, 'Không tìm thấy mã giảm giá');
    sendSuccess(res, coupon);
  } catch (err) { next(err); }
}

export async function validateCoupon(req, res, next) {
  try {
    const code = String(req.body.code || '').trim().toUpperCase();
    const subtotal = Number(req.body.subtotal);
    const now = new Date();
    const coupon = await Coupon.findOne({ code, isActive: true, startDate: { $lte: now }, endDate: { $gte: now } });
    if (!coupon || coupon.usedCount >= coupon.maxUses) return sendError(res, 400, 'Mã giảm giá không hợp lệ hoặc đã hết lượt');
    const accountUseCount = await Order.countDocuments({
      userId: req.user._id,
      couponCode: coupon.code,
      paymentStatus: 'Paid',
    });
    if (accountUseCount >= 3) {
      return sendError(res, 400, 'Tài khoản đã sử dụng mã này đủ 3 lần');
    }
    if (!Number.isFinite(subtotal) || subtotal < coupon.minOrderAmount) return sendError(res, 400, `Đơn hàng cần đạt tối thiểu ${coupon.minOrderAmount}đ`);
    const discountAmount = coupon.discountType === 'percent' ? Math.round(subtotal * coupon.value / 100) : Math.min(subtotal, coupon.value);
    sendSuccess(res, { code: coupon.code, discountAmount, totalAmount: subtotal - discountAmount });
  } catch (err) { next(err); }
}
