import Order from '../models/Order.js';
import Book from '../models/Book.js';
import Coupon from '../models/Coupon.js';
import Payment from '../models/Payment.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { isValidObjectId } from '../utils/validators.js';

/** Hoàn kho cho một cuốn sách (không để soldCount âm) */
function restockBook(bookId, quantity) {
  return Book.updateOne({ _id: bookId }, [
    {
      $set: {
        stock: { $add: ['$stock', quantity] },
        soldCount: { $max: [0, { $subtract: ['$soldCount', quantity] }] },
      },
    },
  ]);
}

/** POST /api/orders — Tạo đơn hàng mới: trừ kho nguyên tử, áp mã giảm giá (nếu có), ghi nhận thanh toán */
export async function createOrder(req, res, next) {
  const deducted = []; // Các sách đã trừ kho, dùng để hoàn kho nếu có lỗi
  let usedCoupon = null;
  let createdOrder = null;

  // Hoàn tác mọi thay đổi đã thực hiện khi đơn hàng không thể hoàn tất.
  // Mỗi bước chỉ được xóa khỏi danh sách sau khi hoàn tác thành công, nên gọi lại nhiều lần vẫn an toàn.
  const rollback = async () => {
    while (deducted.length > 0) {
      const d = deducted[deducted.length - 1];
      await restockBook(d.bookId, d.quantity);
      deducted.pop();
    }
    if (usedCoupon) {
      await Coupon.updateOne({ _id: usedCoupon._id }, { $inc: { usedCount: -1 } });
      usedCoupon = null;
    }
    if (createdOrder) {
      await Order.deleteOne({ _id: createdOrder._id });
      createdOrder = null;
    }
  };

  try {
    const { items, shippingAddress, paymentMethod, couponCode } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return sendError(res, 400, 'Danh sách sản phẩm mua không được rỗng');
    }

    if (
      !shippingAddress ||
      !shippingAddress.fullName?.trim() ||
      !shippingAddress.phone?.trim() ||
      !shippingAddress.address?.trim()
    ) {
      return sendError(res, 400, 'Vui lòng cung cấp đầy đủ thông tin địa chỉ giao hàng');
    }

    const method = paymentMethod === 'Online' ? 'Online' : 'COD';
    const paymentStatus = 'Unpaid';

    // 1. Hợp nhất các sản phẩm trùng bookId và kiểm tra số lượng
    const itemMap = new Map();
    for (const it of items) {
      if (!it.bookId || !isValidObjectId(it.bookId)) {
        return sendError(res, 400, 'Mã sách không hợp lệ');
      }
      const qty = parseInt(it.quantity, 10);
      if (!Number.isInteger(qty) || qty < 1) {
        return sendError(res, 400, 'Số lượng mỗi cuốn sách phải là số nguyên từ 1 trở lên');
      }
      itemMap.set(it.bookId, (itemMap.get(it.bookId) || 0) + qty);
    }

    // 2. Trừ kho nguyên tử từng cuốn (chỉ trừ khi còn đủ hàng) và cộng số lượng đã bán
    const finalOrderItems = [];
    let subtotal = 0;

    for (const [bookId, quantity] of itemMap.entries()) {
      const updatedBook = await Book.findOneAndUpdate(
        { _id: bookId, isActive: { $ne: false }, stock: { $gte: quantity } },
        { $inc: { stock: -quantity, soldCount: quantity } },
        { new: true }
      );

      if (!updatedBook) {
        const bookInfo = await Book.findById(bookId);
        const bookTitle = bookInfo ? `"${bookInfo.title}"` : 'Sách';
        await rollback();
        return sendError(
          res,
          400,
          `Out of Stock: ${bookTitle} không đủ số lượng tồn kho (chỉ còn ${bookInfo ? bookInfo.stock : 0} cuốn)`
        );
      }

      deducted.push({ bookId, quantity });
      subtotal += updatedBook.price * quantity;

      // Lưu "ảnh chụp" tên, ảnh, giá tại thời điểm mua để đơn cũ không bị hỏng khi sách thay đổi
      finalOrderItems.push({
        bookId: updatedBook._id,
        title: updatedBook.title,
        imageUrl: updatedBook.imageUrl,
        quantity,
        price: updatedBook.price,
      });
    }

    // 3. Mã giảm giá (không bắt buộc). Tăng usedCount nguyên tử để hai đơn không cùng dùng lượt cuối.
    let discountAmount = 0;
    let appliedCode = '';
    if (typeof couponCode === 'string' && couponCode.trim()) {
      const now = new Date();
      const normalizedCode = couponCode.trim().toUpperCase();
      const accountUseCount = await Order.countDocuments({
        userId: req.user._id,
        couponCode: normalizedCode,
        paymentStatus: 'Paid',
      });
      if (accountUseCount >= 3) {
        await rollback();
        return sendError(res, 400, 'Tài khoản đã sử dụng mã này đủ 3 lần');
      }
      const coupon = await Coupon.findOneAndUpdate(
        {
          code: normalizedCode,
          isActive: true,
          startDate: { $lte: now },
          endDate: { $gte: now },
          minOrderAmount: { $lte: subtotal },
          $expr: { $lt: ['$usedCount', '$maxUses'] },
        },
        { $inc: { usedCount: 1 } },
        { new: true }
      );

      if (!coupon) {
        await rollback();
        return sendError(
          res,
          400,
          'Mã giảm giá không hợp lệ, đã hết hạn, hết lượt sử dụng hoặc đơn hàng chưa đạt giá trị tối thiểu'
        );
      }

      usedCoupon = coupon;
      appliedCode = coupon.code;
      discountAmount =
        coupon.discountType === 'percent' ? Math.floor((subtotal * coupon.value) / 100) : coupon.value;
      discountAmount = Math.min(discountAmount, subtotal);
    }

    const shippingFee = 0;
    const totalAmount = subtotal + shippingFee - discountAmount;

    // 4. Tạo đơn hàng
    createdOrder = await Order.create({
      userId: req.user._id,
      items: finalOrderItems,
      subtotal,
      shippingFee,
      discountAmount,
      couponCode: appliedCode,
      totalAmount,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        address: shippingAddress.address.trim(),
        city: typeof shippingAddress.city === 'string' ? shippingAddress.city.trim() : '',
        district: typeof shippingAddress.district === 'string' ? shippingAddress.district.trim() : '',
        ward: typeof shippingAddress.ward === 'string' ? shippingAddress.ward.trim() : '',
      },
      paymentMethod: method,
      paymentStatus,
      status: 'Pending',
    });

    // 5. Ghi nhận giao dịch. Thanh toán Online chờ khách xác nhận trong màn hình demo QR.
    await Payment.create({
      orderId: createdOrder._id,
      userId: req.user._id,
      method,
      amount: totalAmount,
      status: 'Pending',
      transactionId: '',
      paidAt: null,
    });

    sendSuccess(res, createdOrder, 201);
  } catch (err) {
    try {
      await rollback();
    } catch {
      // Bỏ qua lỗi hoàn tác để trả về lỗi gốc cho người dùng
    }
    next(err);
  }
}

/** POST /api/orders/:id/demo-payment/confirm — Xác nhận thanh toán demo */
export async function confirmDemoPayment(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, 404, 'Không tìm thấy đơn hàng yêu cầu');
    }

    const order = await Order.findOne({ _id: id, userId: req.user._id });
    if (!order) {
      return sendError(res, 404, 'Không tìm thấy đơn hàng yêu cầu');
    }
    if (order.paymentMethod !== 'Online') {
      return sendError(res, 400, 'Đơn hàng này không sử dụng thanh toán trực tuyến');
    }
    if (order.status === 'Cancelled') {
      return sendError(res, 400, 'Không thể thanh toán đơn hàng đã bị hủy');
    }

    if (order.paymentStatus !== 'Paid') {
      if (order.couponCode) {
        const accountUseCount = await Order.countDocuments({
          userId: order.userId,
          couponCode: order.couponCode,
          paymentStatus: 'Paid',
        });
        if (accountUseCount >= 3) {
          return sendError(res, 400, 'Tài khoản đã sử dụng mã này đủ 3 lần');
        }
      }
      order.paymentStatus = 'Paid';
      await order.save();
    }
    await Payment.updateOne(
      { orderId: order._id },
      {
        $set: {
          status: 'Success',
          paidAt: new Date(),
          transactionId: `SIM-${order.orderCode}`,
        },
        $setOnInsert: {
          orderId: order._id,
          userId: req.user._id,
          method: 'Online',
          amount: order.totalAmount,
        },
      },
      { upsert: true }
    );

    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
}

/** GET /api/orders/:id/my — Chi tiết đơn hàng của người dùng hiện tại */
export async function getMyOrderById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return sendError(res, 404, 'Không tìm thấy đơn hàng yêu cầu');
    }

    const order = await Order.findOne({ _id: id, userId: req.user._id });
    if (!order) {
      return sendError(res, 404, 'Không tìm thấy đơn hàng yêu cầu');
    }

    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
}

/** GET /api/orders/my-orders — Lịch sử đơn hàng của người dùng hiện tại */
export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    sendSuccess(res, orders);
  } catch (err) {
    next(err);
  }
}

/** GET /api/orders — Quản lý toàn bộ đơn hàng (Admin) */
export async function getAllOrders(req, res, next) {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && ['Pending', 'Processing', 'Delivered', 'Cancelled'].includes(status)) {
      filter.status = status;
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    sendSuccess(res, orders);
  } catch (err) {
    next(err);
  }
}

/** PUT /api/orders/:id/status — Cập nhật trạng thái đơn hàng (Admin) */
export async function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidObjectId(id)) {
      return sendError(res, 404, 'Không tìm thấy đơn hàng yêu cầu');
    }

    const order = await Order.findById(id);
    if (!order) {
      return sendError(res, 404, 'Không tìm thấy đơn hàng yêu cầu');
    }

    const current = order.status;

    // Trạng thái cuối cùng không thể đổi tiếp
    if (current === 'Delivered' || current === 'Cancelled') {
      return sendError(res, 400, `Không thể thay đổi trạng thái khi đơn hàng đã ở trạng thái "${current}"`);
    }

    // Quy tắc chuyển trạng thái hợp lệ:
    // Pending -> Processing hoặc Cancelled
    // Processing -> Delivered hoặc Cancelled
    const allowedTransitions = {
      Pending: ['Processing', 'Cancelled'],
      Processing: ['Delivered', 'Cancelled'],
    };

    const allowed = allowedTransitions[current] || [];
    if (!allowed.includes(status)) {
      return sendError(
        res,
        400,
        `Chuyển đổi trạng thái từ "${current}" sang "${status}" không hợp lệ. Chỉ cho phép: ${allowed.join(', ')}`
      );
    }

    const now = new Date();
    const wasPaid = order.paymentStatus === 'Paid'; // ghi nhớ trước khi cập nhật
    const isCod = order.paymentMethod === 'COD';
    if (status === 'Delivered' && isCod && order.couponCode && !wasPaid) {
      const accountUseCount = await Order.countDocuments({
        userId: order.userId,
        couponCode: order.couponCode,
        paymentStatus: 'Paid',
      });
      if (accountUseCount >= 3) {
        return sendError(res, 400, 'Tài khoản đã sử dụng mã này đủ 3 lần');
      }
    }
    const set = { status };
    if (status === 'Delivered') {
      set.deliveredAt = now;
      if (isCod) set.paymentStatus = 'Paid'; // COD thu tiền khi giao hàng
    }
    if (status === 'Cancelled') {
      set.cancelledAt = now;
      if (wasPaid) set.paymentStatus = 'Refunded';
    }

    // Cập nhật nguyên tử: chỉ chuyển khi trạng thái vẫn là `current`.
    // Nhờ vậy hai admin bấm hủy cùng lúc sẽ không hoàn kho hai lần.
    const updated = await Order.findOneAndUpdate(
      { _id: id, status: current },
      { $set: set, $push: { statusHistory: { status, at: now } } },
      { new: true }
    );
    if (!updated) {
      return sendError(res, 409, 'Trạng thái đơn hàng vừa được thay đổi, vui lòng tải lại trang');
    }

    // Hủy đơn: hoàn tồn kho, trả lại lượt dùng mã giảm giá
    if (status === 'Cancelled') {
      for (const item of order.items) {
        await restockBook(item.bookId, item.quantity);
      }
      if (order.couponCode) {
        await Coupon.updateOne({ code: order.couponCode, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
      }
    }

    // Đồng bộ trạng thái giao dịch trong collection payments
    if (status === 'Delivered' && isCod) {
      await Payment.updateMany({ orderId: order._id }, { $set: { status: 'Success', paidAt: now } });
    } else if (status === 'Cancelled') {
      await Payment.updateMany({ orderId: order._id }, { $set: { status: wasPaid ? 'Refunded' : 'Failed' } });
    }

    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}
