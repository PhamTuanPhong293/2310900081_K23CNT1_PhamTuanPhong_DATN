import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Cart() {
  const { cart, totalAmount, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="py-20 text-center bg-white rounded-3xl border border-slate-200 shadow-xs max-w-2xl mx-auto space-y-4">
        <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto text-3xl">
          🛒
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800">Giỏ hàng của bạn đang trống</h2>
        <p className="text-sm text-slate-600 max-w-sm mx-auto">
          Hãy khám phá hàng trăm cuốn sách bổ ích và thêm vào giỏ hàng nhé!
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-3 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all"
        >
          Khám phá sách ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      
      {/* Tiêu đề giỏ hàng */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Giỏ hàng của bạn</h1>
          <p className="text-xs text-slate-600 mt-0.5">Có {cart.length} đầu sách đang chờ thanh toán</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-rose-600 hover:text-rose-700 font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-colors"
        >
          Xóa toàn bộ giỏ
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Danh sách sản phẩm trong giỏ */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
          {cart.map((item) => {
            const itemSubtotal = item.book.price * item.quantity;
            return (
              <div key={item.book._id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                
                {/* Thông tin sản phẩm */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <Link to={`/books/${item.book._id}`} className="shrink-0">
                    <img
                      src={item.book.imageUrl || 'https://placehold.co/300x400?text=Book'}
                      alt={item.book.title}
                      className="w-16 h-22 object-cover rounded-xl shadow-xs border border-slate-100"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wide">
                      {item.book.category}
                    </span>
                    <Link to={`/books/${item.book._id}`}>
                      <h3 className="font-bold text-sm text-slate-800 hover:text-blue-600 truncate mt-0.5" title={item.book.title}>
                        {item.book.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">
                      Đơn giá: <strong className="text-slate-700 font-semibold">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.book.price)}</strong>
                    </p>
                  </div>
                </div>

                {/* Số lượng & Thành tiền */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                  
                  {/* Bộ tăng giảm số lượng */}
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                    <button
                      onClick={() => updateQuantity(item.book._id, item.quantity - 1)}
                      className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 font-bold text-sm"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-xs font-bold text-slate-800 bg-white">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.book._id, item.quantity + 1)}
                      disabled={item.quantity >= item.book.stock}
                      className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 font-bold text-sm disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  {/* Thành tiền */}
                  <div className="text-right min-w-[100px]">
                    <span className="text-sm font-extrabold text-blue-600 block">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(itemSubtotal)}
                    </span>
                  </div>

                  {/* Nút xóa */}
                  <button
                    onClick={() => removeFromCart(item.book._id)}
                    className="p-1.5 text-slate-600 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                    title="Xóa cuốn này"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tóm tắt đơn hàng (Summary Card) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 space-y-6 shadow-xs sticky top-24">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
            Tóm tắt thanh toán
          </h2>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Tạm tính ({cart.reduce((s, i) => s + i.quantity, 0)} cuốn):</span>
              <span className="font-semibold text-slate-800">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalAmount)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Phí vận chuyển:</span>
              <span className="font-semibold text-emerald-600">Miễn phí</span>
            </div>
            <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
              <span className="text-sm font-bold text-slate-900">Tổng thanh toán:</span>
              <span className="text-xl font-extrabold text-blue-600">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalAmount)}
              </span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
          >
            <span>Tiến hành đặt hàng</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>

          <Link
            to="/"
            className="block text-center text-xs text-blue-600 hover:underline font-semibold"
          >
            ← Tiếp tục mua sắm thêm sách
          </Link>
        </div>
      </div>
    </div>
  );
}

