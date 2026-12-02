import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { orderService } from '../services/orderService.js';
import { api } from '../services/api.js';

export default function Checkout() {
  const { cart, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phone: '',
    address: '',
    paymentMethod: 'COD',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  if (cart.length === 0) {
    return (
      <div className="py-20 text-center bg-white rounded-3xl border border-slate-200 max-w-lg mx-auto p-6 space-y-4">
        <span className="text-4xl">🛒</span>
        <h2 className="text-lg font-bold text-slate-800">Không có sản phẩm nào để thanh toán</h2>
        <Link to="/" className="inline-block px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl">
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleApplyCoupon = async () => {
    setCouponError('');
    setCoupon(null);
    try {
      const result = await api.post('/api/coupons/validate', { code: couponCode, subtotal: totalAmount });
      setCoupon(result);
    } catch (err) {
      setCouponError(err.message || 'Không thể áp dụng mã giảm giá');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.address.trim()) {
      setError('Vui lòng điền đầy đủ thông tin giao hàng');
      return;
    }

    setLoading(true);
    try {
      const items = cart.map((item) => ({
        bookId: item.book._id,
        quantity: item.quantity,
      }));

      const result = await orderService.createOrder({
        items,
        shippingAddress: {
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
        },
        paymentMethod: formData.paymentMethod,
        couponCode: coupon?.code || '',
      });

      // Xóa giỏ hàng và chuyển về trang lịch sử đơn hàng
      clearCart();
      if (formData.paymentMethod === 'Online') {
        navigate(`/payment/${result._id}`, {
          state: { order: result },
        });
      } else {
        navigate('/orders?success=1');
      }
    } catch (err) {
      setError(err.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Thông tin thanh toán & Đặt hàng</h1>
        <p className="text-xs text-slate-600 mt-0.5">Vui lòng kiểm tra kỹ địa chỉ nhận hàng và danh sách sách đặt mua</p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs sm:text-sm text-rose-700 font-semibold flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Cột trái: Thông tin giao hàng & Phương thức thanh toán */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* 1. Địa chỉ nhận hàng */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
              <span>📍</span> 1. Địa chỉ giao hàng
            </h2>

            <div className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Họ và tên người nhận *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Số điện thoại liên hệ *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Ví dụ: 0981907669"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Địa chỉ giao hàng chi tiết *</label>
                <textarea
                  name="address"
                  required
                  rows={3}
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Số nhà, tên ngõ/đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* 2. Phương thức thanh toán */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
              <span>💳</span> 2. Phương thức thanh toán
            </h2>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                  formData.paymentMethod === 'COD'
                    ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={formData.paymentMethod === 'COD'}
                  onChange={handleChange}
                  className="mt-1 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm font-bold text-slate-800 block">Thanh toán khi nhận hàng (COD)</span>
                  <span className="text-xs text-slate-600">Bạn sẽ thanh toán tiền mặt cho shipper khi nhận và kiểm tra sách.</span>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                  formData.paymentMethod === 'Online'
                    ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Online"
                  checked={formData.paymentMethod === 'Online'}
                  onChange={handleChange}
                  className="mt-1 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm font-bold text-slate-800 block">Thanh toán Online (QR chuyển khoản mô phỏng)</span>
                  <span className="text-xs text-slate-600">Đơn hàng sẽ chờ xác nhận; bước demo không chuyển tiền thật.</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Cột phải: Xem lại danh sách sách & Tổng tiền */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-6 shadow-xs sticky top-24">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100 flex items-center justify-between">
            <span>Đơn hàng của bạn</span>
            <span className="text-xs text-blue-600 font-semibold">{cart.length} món</span>
          </h2>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Mã giảm giá</label>
            <p className="mt-1 text-xs text-slate-500">Mỗi tài khoản được dùng tối đa 3 lần cho mỗi mã; lượt chỉ tính sau khi thanh toán.</p>
            <div className="flex gap-2">
              <input value={couponCode} onChange={(e) => { setCouponCode(e.target.value); setCoupon(null); }} placeholder="Nhập mã giảm giá"
                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs uppercase focus:outline-none focus:border-blue-500" />
              <button type="button" onClick={handleApplyCoupon} disabled={!couponCode.trim()}
                className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white disabled:opacity-40">Áp dụng</button>
            </div>
            {coupon && <p className="text-xs text-emerald-700">Đã áp dụng {coupon.code}: giảm {new Intl.NumberFormat('vi-VN').format(coupon.discountAmount)}đ</p>}
            {couponError && <p className="text-xs text-rose-600">{couponError}</p>}
          </div>

          {/* Danh sách rút gọn */}
          <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.book._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <img
                    src={item.book.imageUrl || 'https://placehold.co/300x400?text=Book'}
                    alt={item.book.title}
                    className="w-9 h-12 object-cover rounded shadow-xs shrink-0"
                  />
                  <div className="truncate">
                    <p className="font-semibold text-slate-800 truncate">{item.book.title}</p>
                    <p className="text-slate-600">Số lượng: {item.quantity}</p>
                  </div>
                </div>
                <span className="font-bold text-slate-800 shrink-0">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.book.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Tính tiền */}
          <div className="pt-4 border-t border-slate-100 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Tạm tính:</span>
              <span className="font-semibold text-slate-800">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalAmount)}
              </span>
            </div>
            {coupon && <div className="flex justify-between text-emerald-700"><span>Giảm giá ({coupon.code}):</span><span className="font-semibold">−{new Intl.NumberFormat('vi-VN').format(coupon.discountAmount)}đ</span></div>}
            <div className="flex justify-between text-slate-600">
              <span>Phí vận chuyển:</span>
              <span className="font-semibold text-emerald-600">Miễn phí</span>
            </div>
            <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
              <span className="text-sm font-bold text-slate-900">Tổng thanh toán:</span>
              <span className="text-xl font-extrabold text-blue-600">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(coupon?.totalAmount ?? totalAmount)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Đang xử lý trừ kho & tạo đơn...</span>
              </>
            ) : (
              <span>Xác nhận Đặt hàng</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

