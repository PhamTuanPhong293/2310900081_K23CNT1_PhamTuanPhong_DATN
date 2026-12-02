import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import AdminPagination from '../components/AdminPagination.jsx';

const emptyForm = { name: '', description: '' };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [editingCategory, setEditingCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      setCategories(await api.get('/api/admin/categories'));
      setError('');
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách thể loại.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCategories(); }, [loadCategories]);

  const pageSize = 9;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(categories.length / pageSize)));
  const visibleCategories = categories.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      if (editingCategory) {
        await api.put(`/api/admin/categories/${editingCategory._id}`, form);
        setMessage('Đã cập nhật thể loại sách.');
      } else {
        await api.post('/api/admin/categories', form);
        setMessage('Đã tạo thể loại sách.');
      }
      setForm(emptyForm);
      setEditingCategory(null);
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Không thể tạo thể loại sách.');
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.name || '',
      description: category.description || '',
    });
    setError('');
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditing = () => {
    setEditingCategory(null);
    setForm(emptyForm);
    setError('');
    setMessage('');
  };

  const toggleCategory = async (category) => {
    if (category.isActive && !window.confirm(`Xóa thể loại "${category.name}" khỏi cửa hàng? Sách thuộc thể loại này vẫn được giữ nguyên.`)) return;
    setError('');
    setMessage('');
    try {
      if (category.isActive) {
        await api.delete(`/api/admin/categories/${category._id}`);
        setMessage(`Đã xóa thể loại "${category.name}" khỏi cửa hàng.`);
      } else {
        await api.put(`/api/admin/categories/${category._id}`, { isActive: true });
        setMessage(`Đã khôi phục thể loại "${category.name}".`);
      }
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Không thể cập nhật trạng thái thể loại.');
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-widest text-purple-600">Quản trị</p>
        <h1 className="text-2xl font-extrabold text-slate-900">Thể loại sách</h1>
        <p className="mt-1 text-sm text-slate-500">Tạo, sửa hoặc xóa thể loại sách trong cửa hàng.</p>
      </header>

      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-slate-800">{editingCategory ? 'Chỉnh sửa thể loại' : 'Tạo thể loại mới'}</h2>
        <div className="grid gap-4">
          <label className="space-y-1.5 text-sm font-semibold text-slate-700">
            Tên thể loại <span className="text-rose-500">*</span>
            <input
              required
              maxLength={100}
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Ví dụ: Văn học thiếu nhi"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
        </div>
        <label className="block space-y-1.5 text-sm font-semibold text-slate-700">
          Mô tả
          <textarea
            rows={3}
            maxLength={500}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="Giới thiệu ngắn về thể loại này (không bắt buộc)"
            className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={saving} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? 'Đang lưu…' : editingCategory ? 'Lưu thay đổi' : 'Tạo thể loại'}
          </button>
          {editingCategory && <button type="button" onClick={cancelEditing} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Hủy sửa</button>}
          {message && <p role="status" className="text-sm font-semibold text-emerald-700">{message}</p>}
          {error && <p role="alert" className="text-sm font-semibold text-rose-700">{error}</p>}
        </div>
      </form>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-800">Danh sách thể loại</h2>
          <span className="text-xs text-slate-500">{categories.length} thể loại</span>
        </div>
        {loading ? (
          <p className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500">Đang tải thể loại…</p>
        ) : error && categories.length === 0 ? (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{error}</p>
        ) : categories.length === 0 ? (
          <p className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500">Chưa có thể loại nào.</p>
        ) : (
          <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleCategories.map((category) => (
              <article key={category._id || category.name} className="flex min-w-0 items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                {category.imageUrl ? (
                  <img src={category.imageUrl} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl">📚</span>
                )}
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-slate-900">{category.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{category.description || 'Chưa có mô tả.'}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold text-blue-600">{category.bookCount ?? 0} đầu sách</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${category.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {category.isActive ? 'Đang hiển thị' : 'Đã xóa'}
                    </span>
                  </div>
                </div>
                <div className="ml-auto flex shrink-0 gap-1">
                  <button type="button" onClick={() => startEditing(category)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">Sửa</button>
                  <button type="button" onClick={() => toggleCategory(category)} className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${category.isActive ? 'border-rose-200 text-rose-600 hover:bg-rose-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}>
                    {category.isActive ? 'Xóa' : 'Khôi phục'}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <AdminPagination itemCount={categories.length} page={currentPage} onPageChange={setPage} pageSize={pageSize} />
          </>
        )}
      </section>
    </div>
  );
}
