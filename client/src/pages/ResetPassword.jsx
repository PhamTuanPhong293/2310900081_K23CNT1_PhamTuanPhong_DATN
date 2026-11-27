import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authService } from '../services/authService.js';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!token) {
      setError('Liên kết đặt lại mật khẩu không hợp lệ. Hãy yêu cầu liên kết mới.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận chưa khớp.');
      return;
    }

    setLoading(true);
    try {
      const result = await authService.resetPassword(token, password);
      setMessage(result.message || 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.');
    } finally {
      setLoading(false);
    }
  };

  const completed = Boolean(message);

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-0">
      <div className="space-y-5 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-lg sm:p-8">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-xl">🔐</div>
          <h1 className="text-2xl font-extrabold text-slate-900">Tạo mật khẩu mới</h1>
          <p className="mt-2 text-sm text-slate-600">Mật khẩu mới cần có ít nhất 8 ký tự.</p>
        </div>

        {message && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</div>}
        {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

        {!completed && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="new-password" className="mb-1 block text-sm font-semibold text-slate-700">Mật khẩu mới</label>
              <input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm focus:border-blue-500 focus:bg-white focus:outline-none" />
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-1 block text-sm font-semibold text-slate-700">Nhập lại mật khẩu mới</label>
              <input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm focus:border-blue-500 focus:bg-white focus:outline-none" />
            </div>
            <button type="submit" disabled={loading} className="flex w-full items-center justify-center rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? 'Đang cập nhật...' : 'Lưu mật khẩu mới'}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-slate-600">
          {completed ? <Link to="/login" className="font-semibold text-blue-600 hover:underline">Đăng nhập</Link> : <Link to="/forgot-password" className="font-semibold text-blue-600 hover:underline">Yêu cầu liên kết mới</Link>}
        </p>
      </div>
    </div>
  );
}
