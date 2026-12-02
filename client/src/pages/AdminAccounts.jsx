import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import AdminPagination from '../components/AdminPagination.jsx';

export default function AdminAccounts() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const load = async () => {
    try { setUsers(await api.get(`/api/admin/users${search ? `?search=${encodeURIComponent(search)}` : ''}`)); setError(''); }
    catch (err) { setError(err.message || 'Không thể tải tài khoản.'); }
  };
  useEffect(() => { load(); }, []);
  const pageSize = 9;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(users.length / pageSize)));
  const visibleUsers = users.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const toggle = async (user) => {
    try { await api.put(`/api/admin/users/${user._id}/status`, { isActive: !user.isActive }); await load(); }
    catch (err) { setError(err.message || 'Không thể đổi trạng thái tài khoản.'); }
  };
  return (
    <div className="space-y-5 pb-8">
      <header><p className="text-xs font-bold uppercase tracking-widest text-purple-600">Quản trị</p><h1 className="text-2xl font-extrabold">Quản lý tài khoản</h1></header>
      <div className="flex gap-2"><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} onKeyDown={(e) => e.key === 'Enter' && load()} placeholder="Tìm theo tên hoặc email" className="flex-1 rounded-xl border bg-white px-4 py-2.5 text-sm" /><button onClick={load} className="rounded-xl bg-blue-600 px-4 text-sm font-bold text-white">Tìm</button></div>
      {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <div className="overflow-x-auto rounded-2xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-3">Tài khoản</th><th className="p-3">Điện thoại</th><th className="p-3">Vai trò</th><th className="p-3">Trạng thái</th><th className="p-3">Thao tác</th></tr></thead><tbody className="divide-y">
        {visibleUsers.map((user) => <tr key={user._id}><td className="p-3"><strong>{user.fullName}</strong><div className="text-xs text-slate-500">{user.email}</div></td><td className="p-3">{user.phone || '—'}</td><td className="p-3">{user.role === 'Customer' ? 'Khách hàng' : user.role}</td><td className="p-3"><span className={user.isActive ? 'text-emerald-700' : 'text-rose-700'}>{user.isActive ? 'Đang hoạt động' : 'Đã khóa'}</span></td><td className="p-3"><button onClick={() => toggle(user)} disabled={user.role === 'Admin'} className="rounded-lg border px-3 py-1.5 text-xs font-bold disabled:opacity-40">{user.isActive ? 'Khóa' : 'Mở khóa'}</button></td></tr>)}
      </tbody></table>{users.length === 0 && <p className="p-8 text-center text-sm text-slate-500">Không có tài khoản phù hợp.</p>}</div>
      <AdminPagination itemCount={users.length} page={currentPage} onPageChange={setPage} pageSize={pageSize} />
    </div>
  );
}
