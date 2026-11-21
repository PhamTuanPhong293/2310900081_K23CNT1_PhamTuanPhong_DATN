import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-24 text-center space-y-4 max-w-md mx-auto">
      <div className="text-7xl font-extrabold text-blue-600">404</div>
      <h1 className="text-2xl font-extrabold text-slate-900">Không tìm thấy trang</h1>
      <p className="text-xs sm:text-sm text-slate-600">
        Trang bạn đang tìm kiếm không tồn tại hoặc đã được chuyển sang đường dẫn khác.
      </p>
      <Link
        to="/"
        className="inline-block mt-4 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all"
      >
        ← Quay về Trang chủ
      </Link>
    </div>
  );
}

