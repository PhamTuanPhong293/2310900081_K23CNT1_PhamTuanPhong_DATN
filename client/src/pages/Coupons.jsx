import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';

const money = (value) => new Intl.NumberFormat('vi-VN').format(value || 0) + 'đ';

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedCode, setCopiedCode] = useState('');
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api.get('/api/coupons/available')
      .then((data) => { if (!cancelled) setCoupons(data || []); })
      .catch((err) => { if (!cancelled) setError(err.message || 'Không thể tải mã giảm giá.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const copyCode = async (code) => {
    setCopyError('');
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(''), 2000);
    } catch {
      setCopyError('Không thể sao chép tự động. Bạn hãy chọn và sao chép mã bằng tay.');
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-blue-600">Trang chủ</Link><span>/</span><span className="font-semibold text-violet-700">Mã giảm giá</span>
      </nav>

      <header style={{ backgroundImage: 'linear-gradient(110deg, #4c1d95 0%, #a21caf 55%, #be123c 100%)' }} className="relative overflow-hidden rounded-3xl bg-violet-800 p-6 text-white shadow-lg shadow-violet-900/10 sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em]">🎟️ Ưu đãi dành cho bạn</span>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">Mã giảm giá</h1>
          <p className="mt-2 text-sm text-white/90 sm:text-base">Chọn mã còn hiệu lực, sao chép rồi nhập ở bước thanh toán để nhận ưu đãi.</p>
        </div>
        <span aria-hidden="true" className="absolute -right-4 -top-10 text-[160px] opacity-10">%</span>
      </header>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Ưu đãi đang áp dụng</h2>
          {!loading && !error && <p className="mt-1 text-sm text-slate-500">{coupons.length} mã có thể sử dụng</p>}
        </div>
        <Link to="/cart" className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-bold text-violet-700 hover:bg-violet-100">Đến giỏ hàng →</Link>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => <div key={index} className="animate-pulse rounded-2xl border bg-white p-5"><div className="h-6 w-1/2 rounded bg-slate-200" /><div className="mt-4 h-4 w-3/4 rounded bg-slate-100" /><div className="mt-6 h-10 rounded bg-slate-100" /></div>)}
        </div>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>
      ) : coupons.length === 0 ? (
        <div className="space-y-3 rounded-3xl border border-dashed border-violet-200 bg-white p-10 text-center">
          <span className="text-4xl" aria-hidden="true">🎟️</span>
          <h3 className="font-bold text-slate-900">Hiện chưa có mã giảm giá khả dụng</h3>
          <p className="text-sm text-slate-500">Các mã mới sẽ xuất hiện tại đây khi được mở áp dụng.</p>
          <Link to="/books" className="inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">Khám phá kho sách</Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coupons.map((coupon) => (
            <article key={coupon._id || coupon.code} className="relative overflow-hidden rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md">
              <div aria-hidden="true" className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-violet-50" />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-600">Mã ưu đãi</p>
                  <p className="mt-1 font-mono text-xl font-black tracking-wide text-slate-900">{coupon.code}</p>
                </div>
                <span className="rounded-full bg-rose-50 px-2.5 py-1 text-sm font-extrabold text-rose-700">
                  {coupon.discountType === 'percent' ? `-${coupon.value}%` : `-${money(coupon.value)}`}
                </span>
              </div>
              <div className="relative mt-4 space-y-1.5 border-t border-dashed border-slate-200 pt-3 text-xs text-slate-600">
                <p>Đơn tối thiểu: <strong className="text-slate-800">{money(coupon.minOrderAmount)}</strong></p>
                <p>Dùng đến: <strong className="text-slate-800">{new Date(coupon.endDate).toLocaleDateString('vi-VN')}</strong></p>
              </div>
              <button type="button" onClick={() => copyCode(coupon.code)} className="relative mt-4 w-full rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-extrabold text-violet-700 transition hover:bg-violet-100">
                {copiedCode === coupon.code ? '✓ Đã sao chép mã' : 'Sao chép mã'}
              </button>
            </article>
          ))}
        </div>
      )}
      {copyError && <p role="status" className="text-center text-sm text-rose-700">{copyError}</p>}
      <p className="text-center text-xs text-slate-500">Mỗi mã có thể có điều kiện đơn hàng riêng. Mức giảm cuối cùng sẽ được xác nhận khi áp dụng tại thanh toán.</p>
    </div>
  );
}
