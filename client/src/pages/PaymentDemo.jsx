import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { orderService } from '../services/orderService.js';
import { getDemoPaymentInstructions } from '../utils/demoPayment.js';

const vnd = (amount) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);

export default function PaymentDemo() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderLoading, setOrderLoading] = useState(!state?.order);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(state?.order || null);
  const instructions = getDemoPaymentInstructions(order);

  useEffect(() => {
    if (state?.order) return undefined;
    let cancelled = false;
    setOrderLoading(true);
    orderService.getMyOrder(id)
      .then((value) => { if (!cancelled) setOrder(value); })
      .catch((err) => { if (!cancelled) setError(err.message || 'Không tải được đơn hàng.'); })
      .finally(() => { if (!cancelled) setOrderLoading(false); });
    return () => { cancelled = true; };
  }, [id, state?.order]);

  const confirmPayment = async () => {
    setLoading(true);
    setError('');
    try {
      await orderService.confirmDemoPayment(id);
      navigate('/orders?paid=1');
    } catch (err) {
      setError(err.message || 'Không thể xác nhận giao dịch demo.');
    } finally {
      setLoading(false);
    }
  };

  if (orderLoading) {
    return <div className="py-20 text-center text-sm text-slate-500">Đang tải thông tin thanh toán…</div>;
  }

  if (!order || !instructions) {
    return (
      <div className="max-w-xl mx-auto my-12 rounded-3xl border bg-white p-8 text-center space-y-4">
        <h1 className="text-xl font-bold">Không còn thông tin giao dịch</h1>
        <p className="text-sm text-slate-600">Bạn có thể kiểm tra trạng thái đơn hàng trong lịch sử mua hàng.</p>
        <Link to="/orders" className="inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white">Xem đơn hàng</Link>
      </div>
    );
  }

  if (order.paymentStatus === 'Paid') {
    return <div className="max-w-xl mx-auto my-12 rounded-3xl border bg-white p-8 text-center space-y-4"><div className="text-4xl">✓</div><h1 className="text-xl font-bold">Đơn hàng đã thanh toán</h1><p className="text-sm text-slate-600">Mã đơn {order.orderCode} đã được xác nhận trong môi trường demo.</p><Link to="/orders" className="inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white">Xem đơn hàng</Link></div>;
  }

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(instructions.qrPayload)}`;

  return (
    <div className="max-w-3xl mx-auto py-8 pb-16">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9 shadow-sm">
        <div className="text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Thanh toán chuyển khoản mô phỏng</p>
          <h1 className="text-2xl font-extrabold text-slate-900">Quét mã QR demo</h1>
          <p className="text-sm text-slate-600">Mã QR chứa mã giao dịch thử nghiệm, không kết nối ngân hàng và không chuyển tiền thật.</p>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2 md:items-center">
          <div className="flex justify-center">
            <img src={qrUrl} alt="Mã QR thanh toán demo" className="w-60 h-60 rounded-xl border border-slate-200 p-2" />
          </div>
          <div className="space-y-4 text-sm">
            <div className="rounded-2xl bg-slate-50 p-4 space-y-3">
              <div className="flex justify-between gap-3"><span className="text-slate-500">Mã đơn</span><strong>{order.orderCode}</strong></div>
              <div className="flex justify-between gap-3"><span className="text-slate-500">Số tiền</span><strong className="text-blue-700">{vnd(instructions.amount)}</strong></div>
              <div className="flex justify-between gap-3"><span className="text-slate-500">Nội dung demo</span><strong className="text-right">{instructions.reference}</strong></div>
            </div>
            {error && <p className="rounded-xl bg-rose-50 p-3 text-rose-700">{error}</p>}
            <button onClick={confirmPayment} disabled={loading} className="w-full rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-700 disabled:opacity-60">
              {loading ? 'Đang xác nhận…' : 'Xác nhận đã thanh toán (demo)'}
            </button>
            <Link to="/orders" className="block text-center text-sm font-semibold text-slate-600 hover:text-blue-600">Để thanh toán sau</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
