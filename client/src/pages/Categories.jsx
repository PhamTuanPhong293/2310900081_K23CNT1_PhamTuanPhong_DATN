import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/api/catalog/categories')
      .then(setCategories)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  return <div className="max-w-6xl mx-auto py-8 pb-16 space-y-6"><header><p className="text-xs font-bold uppercase tracking-widest text-blue-600">Khám phá</p><h1 className="text-3xl font-extrabold">Thể loại sách</h1><p className="mt-1 text-sm text-slate-500">Lọc kho sách theo chủ đề bạn quan tâm.</p></header>{error && <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">Không tải được thể loại: {error}</p>}{loading ? <p className="rounded-2xl border bg-white p-8 text-center text-slate-500">Đang tải thể loại…</p> : <><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{categories.map((category) => <Link key={category._id || category.name} to={`/books?category=${encodeURIComponent(category.name)}`} className="rounded-2xl border bg-white p-5 hover:border-blue-300 hover:shadow-sm"><span className="text-2xl">📚</span><h2 className="mt-3 font-bold text-slate-900">{category.name}</h2><p className="mt-1 text-sm text-slate-500">{category.description || 'Khám phá sách thuộc thể loại này.'}</p><p className="mt-4 text-xs font-semibold text-blue-600">{category.bookCount ?? 0} đầu sách →</p></Link>)}</div>{categories.length === 0 && !error && <p className="rounded-2xl border bg-white p-8 text-center text-slate-500">Chưa có thể loại vì kho sách chưa có dữ liệu. Thêm sách hoặc nạp dữ liệu mẫu để hiển thị thể loại.</p>}</>}</div>;
}
