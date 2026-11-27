import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { orderService } from '../services/orderService.js';

export default function OrderHistory() {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isSuccess = searchParams.get('success') === '1';
  const isPaid = searchParams.get('paid') === '1';

  useEffect(() => {
    async function fetchOrders() {
      setLoading(true);
      setError(null);
      try {
        const data = await orderService.getMyOrders();
        setOrders(data || []);
      } catch (err) {
        setError(err.message || 'Không thể tải lịch sử đơn hàng');
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const statusMap = {
    Pending: { label: 'Chờ xác nhận', color: 'bg-amber-100 text-amber-800 border-amber-200' },
    Processing: { label: 'Đang xử lý / Đóng gói', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    Delivered: { label: 'Giao thành công', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    Cancelled: { label: 'Đã hủy', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* Banner thành công khi vừa đặt hàng */}
      {isSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-800 animate-fade-in shadow-xs">
          <span className="text-2xl">🎉</span>
          <div>
            <h3 className="font-bold text-sm">Đặt hàng thành công!</h3>
            <p className="text-xs text-emerald-700 mt-0.5">
              Cảm ơn bạn đã mua sách. Đơn hàng của bạn đã được ghi nhận và đang chuẩn bị xử lý.
            </p>
          </div>
        </div>
      )}
      {isPaid && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">Thanh toán demo đã được xác nhận.</div>}

      {/* Header */}
      <div className="pb-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Lịch sử đơn hàng</h1>
          <p className="text-xs text-slate-600 mt-0.5">Theo dõi trạng thái các đơn sách bạn đã mua</p>
        </div>
        <Link
          to="/"
          className="text-xs font-bold text-blue-600 hover:text-blue-700 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
        >
          Mua thêm sách
        </Link>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-rose-200 text-rose-600 text-xs font-semibold">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <span className="text-4xl">📦</span>
          <h3 className="font-bold text-slate-800">Bạn chưa có đơn hàng nào</h3>
          <p className="text-xs text-slate-600">Khám phá kho sách và đặt cuốn sách yêu thích ngay nhé!</p>
          <Link to="/" className="inline-block mt-2 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl">
            Xem kho sách
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const st = statusMap[order.status] || { label: order.status, color: 'bg-slate-100 text-slate-700' };
            return (
              <div key={order._id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
                
                {/* Header của từng đơn */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-600">Mã đơn: </span>
                    <span className="font-mono font-bold text-slate-800">#{order._id}</span>
                    <span className="text-slate-600 mx-2">•</span>
                    <span className="text-slate-600">
                      {new Date(order.createdAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] border ${st.color}`}>
                    {st.label}
                  </span>
                </div>

                {/* Danh sách sách trong đơn */}
                <div className="divide-y divide-slate-50 text-xs">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between gap-3">
                      <div className="flex-1 truncate">
                        <span className="font-semibold text-slate-800">{item.title}</span>
                        <span className="text-slate-600 ml-2">x {item.quantity}</span>
                      </div>
                      <span className="font-medium text-slate-700 shrink-0">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer đơn hàng: Địa chỉ nhận & Tổng tiền */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-2 text-xs">
                  <div className="text-slate-600 space-y-0.5">
                    <p>📍 Giao tới: <strong className="text-slate-700">{order.shippingAddress?.fullName}</strong> ({order.shippingAddress?.phone})</p>
                    <p className="line-clamp-1">{order.shippingAddress?.address}</p>
                    <p>Phương thức: <span className="font-semibold text-slate-700">{order.paymentMethod}</span></p>
                    {order.couponCode && <p>Mã giảm giá: <span className="font-semibold text-emerald-700">{order.couponCode} (−{new Intl.NumberFormat('vi-VN').format(order.discountAmount || 0)}đ)</span></p>}
                  </div>
                  <div className="text-right sm:self-end">
                    <span className="text-xs text-slate-600">Tổng tiền thanh toán: </span>
                    <span className="text-base font-extrabold text-blue-600 ml-1">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.totalAmount)}
                    </span>
                    {order.paymentMethod === 'Online' && order.paymentStatus !== 'Paid' && order.status !== 'Cancelled' && (
                      <Link to={`/payment/${order._id}`} className="mt-2 block rounded-lg bg-blue-600 px-3 py-2 font-bold text-white hover:bg-blue-700">Tiếp tục thanh toán demo</Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

