import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const isExpired = searchParams.get('expired') === '1';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await login(email, password);
      const destination = redirect !== '/' ? redirect : data.user?.role === 'Admin' ? '/admin' : '/';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || 'Đăng nhập không thành công');
    } finally {
      setLoading(false);
    }
  };

  const fillAdmin = () => {
    setEmail('phongpham293@gmail.com');
    setPassword('');
    setError(null);
  };

  const fillCustomer = () => {
    setEmail('customer@gmail.com');
    setPassword('customer123');
    setError(null);
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 sm:px-0">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg p-6 sm:p-8 space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto text-xl font-bold shadow-xs">
            🔐
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Đăng nhập hệ thống</h1>
          <p className="text-xs text-slate-600">Đăng nhập tài khoản Khách hàng hoặc Quản trị viên</p>
        </div>

        {/* Thông báo hết phiên hoặc lỗi */}
        {isExpired && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 font-semibold text-center">
            Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold text-center animate-shake">
            {error}
          </div>
        )}

        {/* Form đăng nhập */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Email đăng nhập</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="block font-semibold text-slate-700">Mật khẩu</label>
              <Link to="/forgot-password" className="font-semibold text-blue-600 hover:underline">Quên mật khẩu?</Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>Đăng nhập ngay</span>
            )}
          </button>
        </form>

        {/* Nút điền nhanh tài khoản demo */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <p className="text-[11px] text-center text-slate-600 font-medium">Tài khoản thử nghiệm nhanh:</p>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={fillAdmin}
              className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-semibold rounded-lg border border-purple-200 transition-colors truncate"
              title="Điền email quản trị"
            >
              👑 Email quản trị
            </button>
            <button
              type="button"
              onClick={fillCustomer}
              className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold rounded-lg border border-emerald-200 transition-colors truncate"
              title="Điền tài khoản khách hàng mẫu"
            >
              👤 Tài khoản Khách hàng
            </button>
          </div>
        </div>

        {/* Link chuyển sang đăng ký */}
        <p className="text-center text-xs text-slate-600 pt-2">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="font-bold text-blue-600 hover:underline">
            Đăng ký tài khoản mới
          </Link>
        </p>
      </div>
    </div>
  );
}

