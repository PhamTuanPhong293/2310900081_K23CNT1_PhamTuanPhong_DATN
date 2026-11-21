import Order from '../models/Order.js';
import Book from '../models/Book.js';
import { sendSuccess, sendError } from '../utils/http.js';
import { isValidObjectId } from '../utils/validators.js';

/** POST /api/orders — Tạo đơn hàng mới với cơ chế trừ kho nguyên tử */
export async function createOrder(req, res, next) {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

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
    const paymentStatus = method === 'Online' ? 'Paid' : 'Unpaid';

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

    // 2. Trừ kho nguyên tử từng cuốn sách
    const deductedBooks = []; // Lưu danh sách đã trừ để hoàn kho nếu có lỗi
    const finalOrderItems = [];
    let totalAmount = 0;

    for (const [bookId, quantity] of itemMap.entries()) {
      // Trừ kho nguyên tử chỉ khi stock >= quantity
      const updatedBook = await Book.findOneAndUpdate(
        { _id: bookId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!updatedBook) {
        // Cuốn sách này bị thiếu hàng! Lấy thông tin sách để báo lỗi
        const bookInfo = await Book.findById(bookId);
        const bookTitle = bookInfo ? `"${bookInfo.title}"` : 'Sách';

        // Hoàn lại kho cho các sách đã trừ trước đó (Rollback)
        for (const deducted of deductedBooks) {
          await Book.findByIdAndUpdate(deducted.bookId, {
            $inc: { stock: deducted.quantity },
          });
        }

        return sendError(
          res,
          400,
          `Out of Stock: ${bookTitle} không đủ số lượng tồn kho (chỉ còn ${bookInfo ? bookInfo.stock : 0} cuốn)`
        );
      }

      deductedBooks.push({ bookId, quantity });
      const itemSubtotal = updatedBook.price * quantity;
      totalAmount += itemSubtotal;

      finalOrderItems.push({
        bookId: updatedBook._id,
        title: updatedBook.title,
        quantity,
        price: updatedBook.price,
      });
    }

    // 3. Tạo bản ghi Order
    const order = await Order.create({
      userId: req.user._id,
      items: finalOrderItems,
      totalAmount,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        address: shippingAddress.address.trim(),
      },
      paymentMethod: method,
      paymentStatus,
      status: 'Pending',
    });

    sendSuccess(res, order, 201);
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

    // Kiểm tra trạng thái cuối cùng không thể đổi tiếp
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

    // Khi chuyển sang Cancelled -> Hoàn trả tồn kho cho các sách
    if (status === 'Cancelled') {
      for (const item of order.items) {
        await Book.findByIdAndUpdate(item.bookId, {
          $inc: { stock: item.quantity },
        });
      }
    }

    order.status = status;
    await order.save();

    sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
}

