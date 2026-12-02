import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookService } from '../services/bookService.js';
import BookCard from '../components/BookCard.jsx';

const PAGE_SIZE = 12;

export default function SaleBooks() {
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadDiscountedBooks() {
      setLoading(true);
      setError('');
      try {
        const result = await bookService.getBooks({ discounted: true, sort: 'discount_desc', page, limit: PAGE_SIZE });
        if (cancelled) return;
        setBooks(result.items || []);
        setTotal(result.total || 0);
        setTotalPages(result.totalPages || 1);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Không thể tải danh sách sách giảm giá.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadDiscountedBooks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => { cancelled = true; };
  }, [page]);

  return (
    <div className="space-y-8 pb-16">
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-blue-600">Trang chủ</Link><span>/</span><span className="font-semibold text-rose-700">Sách giảm giá</span>
      </nav>

      <header style={{ backgroundImage: 'linear-gradient(110deg, #be123c 0%, #ea580c 58%, #d97706 100%)' }} className="relative overflow-hidden rounded-3xl bg-rose-700 p-6 text-white shadow-lg shadow-rose-900/10 sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em]">🔥 Ưu đãi Sách Nhà</span>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">Sách giảm giá</h1>
          <p className="mt-2 text-sm text-white/90 sm:text-base">Tìm sách đang có giá bán thấp hơn giá gốc. Mức giảm được tính trực tiếp từ giá của từng cuốn.</p>
        </div>
        <span aria-hidden="true" className="absolute -right-6 -top-14 text-[180px] opacity-10">%</span>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Ưu đãi đang áp dụng</h2>
          {!loading && !error && <p className="mt-1 text-sm text-slate-500">{total} cuốn sách đang giảm giá</p>}
        </div>
        <Link to="/books" className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700">Xem toàn bộ kho sách →</Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 sm:gap-6">
          {Array.from({ length: 8 }, (_, index) => <div key={index} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4"><div className="aspect-[3/4] rounded-xl bg-slate-200" /><div className="mt-3 h-4 w-3/4 rounded bg-slate-200" /><div className="mt-2 h-3 w-1/2 rounded bg-slate-100" /></div>)}
        </div>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>
      ) : books.length === 0 ? (
        <div className="space-y-3 rounded-3xl border border-dashed border-rose-200 bg-white p-10 text-center">
          <span className="text-4xl" aria-hidden="true">📚</span>
          <h3 className="font-bold text-slate-900">Hiện chưa có sách giảm giá</h3>
          <p className="text-sm text-slate-500">Các chương trình ưu đãi mới sẽ được cập nhật tại đây.</p>
          <Link to="/books" className="inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">Khám phá kho sách</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 sm:gap-6">
            {books.map((book) => <BookCard key={book._id} book={book} />)}
          </div>
          {totalPages > 1 && (
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">Trang <strong className="text-slate-800">{page}</strong> / {totalPages}</p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">← Trang trước</button>
                <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Trang sau →</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
