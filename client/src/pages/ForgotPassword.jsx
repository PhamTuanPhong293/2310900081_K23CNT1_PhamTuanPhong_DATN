import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const result = await authService.requestPasswordReset(email.trim());
      setMessage(result.message || 'Nếu email có tài khoản, hướng dẫn đặt lại mật khẩu sẽ được gửi tới hộp thư.');
    } catch (err) {
      setError(err.message || 'Chưa thể gửi email đặt lại mật khẩu. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-0">
      <div className="space-y-5 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-lg sm:p-8">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-xl">🔑</div>
          <h1 className="text-2xl font-extrabold text-slate-900">Quên mật khẩu?</h1>
          <p className="mt-2 text-sm text-slate-600">Nhập email tài khoản, chúng tôi sẽ gửi liên kết tạo mật khẩu mới.</p>
        </div>

        {message && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</div>}
        {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reset-email" className="mb-1 block text-sm font-semibold text-slate-700">Email tài khoản</label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>
          <button type="submit" disabled={loading} className="flex w-full items-center justify-center rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? 'Đang gửi...' : 'Gửi liên kết đặt lại mật khẩu'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600"><Link to="/login" className="font-semibold text-blue-600 hover:underline">Quay lại đăng nhập</Link></p>
      </div>
    </div>
  );
}
