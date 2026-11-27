import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

const sections = [
  { key: 'stats', label: 'Thống kê', icon: '📊' },
  { key: 'books', label: 'Quản lý sách', icon: '📚' },
  { key: 'categories', label: 'Thể loại sách', icon: '📖', to: '/admin/categories' },
  { key: 'authors', label: 'Thêm tác giả', icon: '✍️', to: '/admin/authors' },
  { key: 'orders', label: 'Quản lý đơn hàng', icon: '📦' },
];

const linkClass = ({ isActive }) =>
  `flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition-colors ${
    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
  }`;

export default function AdminLayout() {
  const [activeTab, setActiveTab] = useState('stats');
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-5 pb-12 lg:flex-row lg:items-start lg:gap-7">
      <aside className="w-full shrink-0 lg:w-64">
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:sticky lg:top-6">
          <div className="mb-3 hidden border-b border-slate-100 px-3 pb-4 pt-2 lg:block">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">Sách Nhà</p>
            <h2 className="mt-1 text-lg font-extrabold text-slate-900">Quản trị</h2>
          </div>
          <nav aria-label="Điều hướng quản trị" className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
            {sections.map(({ key, label, icon, to }) => {
              if (to) {
                return (
                  <NavLink key={key} to={to} className={linkClass}>
                    <span aria-hidden="true">{icon}</span><span>{label}</span>
                  </NavLink>
                );
              }
              const active = location.pathname === '/admin' && activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setActiveTab(key);
                    if (location.pathname !== '/admin') navigate('/admin');
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition-colors ${
                    active ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span aria-hidden="true">{icon}</span>
                  <span>{label}</span>
                </button>
              );
            })}
            <NavLink to="/admin/accounts" className={linkClass}>
              <span aria-hidden="true">👥</span><span>Tài khoản</span>
            </NavLink>
            <NavLink to="/admin/coupons" className={linkClass}>
              <span aria-hidden="true">🏷️</span><span>Mã giảm giá</span>
            </NavLink>
          </nav>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <Outlet context={{ activeTab, setActiveTab }} />
      </main>
    </div>
  );
}
