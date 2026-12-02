import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import AdminPagination from '../components/AdminPagination.jsx';

const emptyForm = { name: '', bio: '' };

export default function AdminAuthors() {
  const [authors, setAuthors] = useState([]);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [editingAuthor, setEditingAuthor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadAuthors = useCallback(async () => {
    setLoading(true);
    try {
      setAuthors(await api.get('/api/admin/authors'));
      setError('');
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách tác giả.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAuthors(); }, [loadAuthors]);

  const pageSize = 9;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(authors.length / pageSize)));
  const visibleAuthors = authors.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      if (editingAuthor) {
        await api.put(`/api/admin/authors/${editingAuthor._id}`, form);
        setMessage('Đã cập nhật tác giả.');
      } else {
        await api.post('/api/admin/authors', form);
        setMessage('Đã thêm tác giả.');
      }
      setForm(emptyForm);
      setEditingAuthor(null);
      await loadAuthors();
    } catch (err) {
      setError(err.message || 'Không thể thêm tác giả.');
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (author) => {
    setEditingAuthor(author);
    setForm({ name: author.name || '', bio: author.bio || '' });
    setError('');
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditing = () => {
    setEditingAuthor(null);
    setForm(emptyForm);
    setError('');
    setMessage('');
  };

  const toggleAuthor = async (author) => {
    if (author.isActive && !window.confirm(`Xóa tác giả "${author.name}" khỏi cửa hàng? Sách của tác giả này vẫn được giữ nguyên.`)) return;
    setError('');
    setMessage('');
    try {
      if (author.isActive) {
        await api.delete(`/api/admin/authors/${author._id}`);
        setMessage(`Đã xóa tác giả "${author.name}" khỏi cửa hàng.`);
      } else {
        await api.put(`/api/admin/authors/${author._id}`, { isActive: true });
        setMessage(`Đã khôi phục tác giả "${author.name}".`);
      }
      await loadAuthors();
    } catch (err) {
      setError(err.message || 'Không thể cập nhật tác giả.');
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-widest text-purple-600">Quản trị</p>
        <h1 className="text-2xl font-extrabold text-slate-900">Quản lý tác giả</h1>
        <p className="mt-1 text-sm text-slate-500">Thêm, sửa hoặc xóa hồ sơ tác giả trong cửa hàng.</p>
      </header>

      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-slate-800">{editingAuthor ? 'Chỉnh sửa tác giả' : 'Thêm tác giả mới'}</h2>
        <label className="block space-y-1.5 text-sm font-semibold text-slate-700">
          Tên tác giả <span className="text-rose-500">*</span>
          <input
            required
            maxLength={150}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Nhập tên tác giả"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>
        <label className="block space-y-1.5 text-sm font-semibold text-slate-700">
          Tiểu sử
          <textarea
            rows={4}
            maxLength={2000}
            value={form.bio}
            onChange={(event) => setForm({ ...form, bio: event.target.value })}
            placeholder="Giới thiệu ngắn về tác giả (không bắt buộc)"
            className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={saving} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? 'Đang lưu…' : editingAuthor ? 'Lưu thay đổi' : 'Thêm tác giả'}
          </button>
          {editingAuthor && <button type="button" onClick={cancelEditing} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Hủy sửa</button>}
          {message && <p role="status" className="text-sm font-semibold text-emerald-700">{message}</p>}
          {error && <p role="alert" className="text-sm font-semibold text-rose-700">{error}</p>}
        </div>
      </form>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-800">Tác giả hiện có</h2>
          <span className="text-xs text-slate-500">{authors.length} tác giả</span>
        </div>
        {loading ? (
          <p className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500">Đang tải tác giả…</p>
        ) : error && authors.length === 0 ? (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{error}</p>
        ) : authors.length === 0 ? (
          <p className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500">Chưa có tác giả nào.</p>
        ) : (
          <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleAuthors.map((author) => (
              <article key={author._id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 className="font-bold text-slate-900">{author.name}</h3>
                <p className="mt-1 line-clamp-3 text-xs text-slate-500">{author.bio || 'Chưa có tiểu sử.'}</p>
                <div className="mt-3 flex items-center gap-2">
                  <p className="text-xs font-semibold text-blue-600">{author.bookCount ?? 0} đầu sách</p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${author.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {author.isActive ? 'Đang hiển thị' : 'Đã xóa'}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => startEditing(author)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">Sửa</button>
                  <button type="button" onClick={() => toggleAuthor(author)} className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${author.isActive ? 'border-rose-200 text-rose-600 hover:bg-rose-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}>
                    {author.isActive ? 'Xóa' : 'Khôi phục'}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <AdminPagination itemCount={authors.length} page={currentPage} onPageChange={setPage} pageSize={pageSize} />
          </>
        )}
      </section>
    </div>
  );
}
