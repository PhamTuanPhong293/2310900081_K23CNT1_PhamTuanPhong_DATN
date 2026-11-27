import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';

export default function Authors() {
  const [authors, setAuthors] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/api/catalog/authors')
      .then(setAuthors)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  return <div className="max-w-6xl mx-auto py-8 pb-16 space-y-6"><header><p className="text-xs font-bold uppercase tracking-widest text-blue-600">Khám phá</p><h1 className="text-3xl font-extrabold">Tác giả</h1><p className="mt-1 text-sm text-slate-500">Danh sách tác giả được tổng hợp từ kho sách.</p></header>{error && <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">Không tải được danh sách tác giả: {error}</p>}{loading ? <p className="rounded-2xl border bg-white p-8 text-center text-slate-500">Đang tải tác giả…</p> : <><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{authors.map((author) => <Link key={author._id} to={`/books?search=${encodeURIComponent(author.name)}`} className="rounded-2xl border bg-white p-5 hover:border-blue-300 hover:shadow-sm"><h2 className="font-bold text-slate-900">{author.name}</h2><p className="mt-2 text-sm text-slate-500 line-clamp-3">{author.bio || 'Tìm các đầu sách của tác giả trong cửa hàng.'}</p><p className="mt-4 text-xs font-semibold text-blue-600">{author.bookCount} đầu sách →</p></Link>)}</div>{authors.length === 0 && !error && <p className="rounded-2xl border bg-white p-8 text-center text-slate-500">Chưa có tác giả vì kho sách chưa có dữ liệu. Thêm sách hoặc nạp dữ liệu mẫu để hiển thị tác giả.</p>}</>}</div>;
}
