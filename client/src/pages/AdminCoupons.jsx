import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import AdminPagination from '../components/AdminPagination.jsx';

const blank = { code: '', discountType: 'percent', value: '', minOrderAmount: 0, maxUses: 100, endDate: '', isActive: true };
const money = (value) => new Intl.NumberFormat('vi-VN').format(value || 0) + 'đ';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const load = async () => { try { setCoupons(await api.get('/api/coupons')); } catch (err) { setError(err.message || 'Không thể tải mã giảm giá.'); } };
  useEffect(() => { load(); }, []);
  const pageSize = 9;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(coupons.length / pageSize)));
  const visibleCoupons = coupons.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const submit = async (event) => {
    event.preventDefault(); setError(''); setMessage('');
    try {
      await api.post('/api/coupons', { ...form, value: Number(form.value), minOrderAmount: Number(form.minOrderAmount), maxUses: Number(form.maxUses), endDate: new Date(form.endDate).toISOString() });
      setForm(blank); setMessage('Đã tạo mã giảm giá.'); await load();
    } catch (err) { setError(err.message || 'Không thể tạo mã giảm giá.'); }
  };
  const toggle = async (coupon) => {
    try { await api.put(`/api/coupons/${coupon._id}`, { ...coupon, isActive: !coupon.isActive }); await load(); }
    catch (err) { setError(err.message || 'Không thể cập nhật mã.'); }
  };
  return (
    <div className="space-y-6 pb-8">
      <header><p className="text-xs font-bold uppercase tracking-widest text-purple-600">Quản trị</p><h1 className="text-2xl font-extrabold">Mã giảm giá</h1></header>
      <form onSubmit={submit} className="grid gap-3 rounded-2xl border bg-white p-5 sm:grid-cols-3">
        <input required minLength="3" maxLength="30" placeholder="Mã, ví dụ: SACH10" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="rounded-xl border px-3 py-2 text-sm" />
        <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="rounded-xl border px-3 py-2 text-sm"><option value="percent">Giảm theo %</option><option value="fixed">Giảm số tiền</option></select>
        <input required type="number" min="1" max={form.discountType === 'percent' ? 100 : undefined} placeholder="Giá trị giảm" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
        <input type="number" min="0" placeholder="Đơn tối thiểu (đ)" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
        <input required type="number" min="1" placeholder="Số lượt sử dụng" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
        <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
        <button className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white sm:col-span-3">Tạo mã giảm giá</button>
        {message && <p className="text-sm text-emerald-700 sm:col-span-3">{message}</p>}{error && <p className="text-sm text-rose-700 sm:col-span-3">{error}</p>}
      </form>
      <div className="grid gap-3 md:grid-cols-2">{visibleCoupons.map((coupon) => <article key={coupon._id} className="flex items-center justify-between gap-4 rounded-2xl border bg-white p-4"><div><strong className="font-mono text-lg">{coupon.code}</strong><p className="text-xs text-slate-500">{coupon.discountType === 'percent' ? `${coupon.value}%` : money(coupon.value)} · đơn từ {money(coupon.minOrderAmount)}</p><p className="text-xs text-slate-500">Đã dùng {coupon.usedCount}/{coupon.maxUses} · hết hạn {new Date(coupon.endDate).toLocaleDateString('vi-VN')}</p></div><button onClick={() => toggle(coupon)} className="rounded-lg border px-3 py-2 text-xs font-bold">{coupon.isActive ? 'Tắt mã' : 'Bật mã'}</button></article>)}{coupons.length === 0 && <p className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500">Chưa có mã giảm giá.</p>}</div>
      <AdminPagination itemCount={coupons.length} page={currentPage} onPageChange={setPage} pageSize={pageSize} />
    </div>
  );
}
