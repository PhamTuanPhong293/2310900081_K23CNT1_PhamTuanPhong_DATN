import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';

export default function AccountSettings() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true); setMessage(''); setError('');
    try {
      const updated = await api.put('/api/auth/me', form);
      updateUser(updated);
      setMessage('Đã cập nhật thông tin tài khoản.');
    } catch (err) { setError(err.message || 'Không thể cập nhật tài khoản.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 pb-16">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold text-slate-900">Tài khoản của tôi</h1>
        <p className="mt-1 text-sm text-slate-500">Cập nhật thông tin liên hệ dùng cho đơn hàng.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">Họ và tên
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">Email
            <input disabled value={user?.email || ''} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-normal text-slate-500" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">Số điện thoại
            <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" />
          </label>
          {message && <p className="text-sm text-emerald-700">{message}</p>}
          {error && <p className="text-sm text-rose-700">{error}</p>}
          <button disabled={saving} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{saving ? 'Đang lưu…' : 'Lưu thay đổi'}</button>
        </form>
      </div>
    </div>
  );
}
