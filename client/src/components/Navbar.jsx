import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { bookService } from '../services/bookService.js';
import { api } from '../services/api.js';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [activeCatalogView, setActiveCatalogView] = useState('categories');

  useEffect(() => {
    Promise.all([bookService.getCategories(), api.get('/api/catalog/authors')])
      .then(([categoryList, authorList]) => {
        setCategories(categoryList || []);
        setAuthors(authorList || []);
      })
      .catch(() => {
        bookService.getCategories().then(setCategories).catch(() => setCategories([]));
      });
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/books?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/books');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <img src="/images/brand/sach-nha-logo.svg" alt="Sách Nhà — Sách giấy chọn lọc, giao tận nhà" className="h-11 w-auto max-w-[176px] transition-transform group-hover:scale-[1.02]" />
          </Link>

          {/* Thanh tìm kiếm */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <input
                type="text"
                placeholder="Tìm tên sách, tác giả, thể loại..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 border border-transparent rounded-full focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
              />
              <svg className="w-4 h-4 text-slate-600 absolute left-3.5 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </form>

          {/* Navigation Links */}
          <div className="hidden lg:flex items-center gap-1">
            <Link
              to="/"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === '/' ? 'text-blue-600 bg-blue-50' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              Trang chủ
            </Link>

            <div className="group relative">
              <Link to="/books" aria-haspopup="true" className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 ${location.pathname.startsWith('/books') || location.pathname.startsWith('/sale') || location.pathname.startsWith('/coupons') || location.pathname.startsWith('/categories') || location.pathname.startsWith('/authors') ? 'text-blue-600 bg-blue-50' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'}`}>
                <span aria-hidden="true" className="text-base">▦</span> Kho sách <span aria-hidden="true" className="text-[10px]">⌄</span>
              </Link>
              <div className="invisible pointer-events-none absolute left-1/2 top-full z-50 w-[min(1080px,calc(100vw-2rem))] -translate-x-1/2 pt-3 opacity-0 transition duration-150 group-hover:visible group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:opacity-100">
                <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:grid-cols-[220px_minmax(0,1fr)]">
                  <aside className="border-b border-slate-100 bg-slate-50 p-5 sm:border-b-0 sm:border-r">
                    <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-500">Danh mục sản phẩm</p>
                    <div className="flex flex-col gap-1">
                      <Link to="/books" onMouseEnter={() => setActiveCatalogView('books')} className={`rounded-lg px-3 py-2.5 text-sm font-bold ${activeCatalogView === 'books' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-700 hover:bg-white hover:text-blue-600'}`}>Kho sách</Link>
                      <Link to="/categories" onMouseEnter={() => setActiveCatalogView('categories')} className={`rounded-lg px-3 py-2.5 text-sm font-bold ${activeCatalogView === 'categories' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-700 hover:bg-white hover:text-blue-600'}`}>Thể loại</Link>
                      <Link to="/authors" onMouseEnter={() => setActiveCatalogView('authors')} className={`rounded-lg px-3 py-2.5 text-sm font-bold ${activeCatalogView === 'authors' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-700 hover:bg-white hover:text-blue-600'}`}>Tác giả</Link>
                    </div>
                  </aside>
                  <div className="p-5 sm:p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Khám phá</p>
                        <h2 className="mt-1 text-lg font-extrabold text-slate-900">{activeCatalogView === 'authors' ? 'Tác giả' : activeCatalogView === 'books' ? 'Kho sách' : 'Thể loại sách'}</h2>
                      </div>
                      <Link to={activeCatalogView === 'authors' ? '/authors' : activeCatalogView === 'books' ? '/books' : '/categories'} className="text-xs font-bold text-blue-600 hover:text-blue-800">Xem tất cả →</Link>
                    </div>
                    {activeCatalogView === 'authors' ? (
                      authors.length > 0 ? (
                        <div className="grid max-h-[min(55vh,420px)] grid-cols-2 gap-x-5 gap-y-1 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
                          {authors.map((author) => <Link key={author._id || author.name} to={`/books?search=${encodeURIComponent(author.name)}`} className="truncate rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700" title={author.name}>{author.name}</Link>)}
                        </div>
                      ) : <p className="py-8 text-center text-sm text-slate-500">Chưa có tác giả.</p>
                    ) : activeCatalogView === 'books' ? (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <Link to="/books" className="rounded-xl border border-slate-200 p-4 hover:border-blue-300 hover:bg-blue-50/50">
                          <span className="text-2xl" aria-hidden="true">📚</span><h3 className="mt-2 font-bold text-slate-900">Tất cả sách</h3><p className="mt-1 text-xs text-slate-500">Duyệt toàn bộ đầu sách trong cửa hàng.</p>
                        </Link>
                        <Link to="/books?featured=true" className="rounded-xl border border-slate-200 p-4 hover:border-blue-300 hover:bg-blue-50/50">
                          <span className="text-2xl" aria-hidden="true">⭐</span><h3 className="mt-2 font-bold text-slate-900">Sách nổi bật</h3><p className="mt-1 text-xs text-slate-500">Xem những cuốn sách được đề xuất.</p>
                        </Link>
                        <Link to="/sale" className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 hover:border-rose-300 hover:bg-rose-50">
                          <span className="text-2xl" aria-hidden="true">🔥</span><h3 className="mt-2 font-bold text-rose-700">Sách giảm giá</h3><p className="mt-1 text-xs text-slate-600">Xem các cuốn đang có giá ưu đãi.</p>
                        </Link>
                        <Link to="/coupons" className="rounded-xl border border-violet-200 bg-violet-50/60 p-4 hover:border-violet-300 hover:bg-violet-50">
                          <span className="text-2xl" aria-hidden="true">🎟️</span><h3 className="mt-2 font-bold text-violet-700">Mã giảm giá</h3><p className="mt-1 text-xs text-slate-600">Xem mã ưu đãi còn hiệu lực.</p>
                        </Link>
                      </div>
                    ) : (
                      categories.length > 0 ? (
                        <div className="grid max-h-[min(55vh,420px)] grid-cols-2 gap-x-5 gap-y-1 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
                          {categories.map((category) => <Link key={category} to={`/books?category=${encodeURIComponent(category)}`} className="truncate rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700" title={category}>{category}</Link>)}
                        </div>
                      ) : <p className="py-8 text-center text-sm text-slate-500">Chưa có thể loại sách.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {user && (
              <>
                <Link
                  to="/todos"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === '/todos' ? 'text-blue-600 bg-blue-50' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  Công việc
                </Link>
                <Link
                  to="/orders"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === '/orders' ? 'text-blue-600 bg-blue-50' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  Đơn mua
                </Link>
              </>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                  location.pathname === '/admin' ? 'text-purple-600 bg-purple-50' : 'text-purple-600 hover:bg-purple-50'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse"></span>
                Quản trị Admin
              </Link>
            )}
          </div>

          {/* Giỏ hàng & Tài khoản */}
          <div className="flex items-center gap-3">
            {/* Nút giỏ hàng */}
            <Link
              to="/cart"
              className="relative p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors"
              title="Xem giỏ hàng"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm animate-scale">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Link>

            {/* Khối User / Đăng nhập */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/account" aria-label="Mở hồ sơ tài khoản" className="flex items-center gap-2 rounded-xl py-1.5 pl-2 pr-1 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-full border border-slate-200 object-cover shadow-sm" />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-xs font-bold text-white shadow-sm">
                      {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}
                  <div className="hidden xl:flex flex-col text-left">
                    <span className="text-xs font-semibold text-slate-800 line-clamp-1 max-w-[120px]">{user.fullName}</span>
                    <span className="text-[10px] text-slate-600">{user.role}</span>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="hidden sm:inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Đăng xuất"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-blue-600 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm hover:shadow transition-all"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg lg:hidden"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-slate-100 flex flex-col gap-2">
            <form onSubmit={handleSearchSubmit} className="mb-3">
              <input
                type="text"
                placeholder="Tìm sách..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 text-sm bg-slate-100 rounded-lg focus:outline-none"
              />
            </form>
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-100">
              Trang chủ
            </Link>
            <details className="rounded-xl border border-slate-100 px-3 py-2">
              <summary className="cursor-pointer list-none text-sm font-semibold text-slate-700">Kho sách <span className="float-right text-slate-400">⌄</span></summary>
              <div className="mt-2 flex flex-col border-l-2 border-blue-100 pl-3">
                <Link to="/books" onClick={() => setMobileMenuOpen(false)} className="px-2 py-2 text-sm text-slate-600 hover:text-blue-600">Tất cả sách</Link>
                <Link to="/sale" onClick={() => setMobileMenuOpen(false)} className="px-2 py-2 text-sm text-rose-700 hover:text-rose-800">Sách giảm giá</Link>
                <Link to="/coupons" onClick={() => setMobileMenuOpen(false)} className="px-2 py-2 text-sm text-violet-700 hover:text-violet-800">Mã giảm giá</Link>
                <Link to="/categories" onClick={() => setMobileMenuOpen(false)} className="px-2 py-2 text-sm text-slate-600 hover:text-blue-600">Thể loại sách</Link>
                <Link to="/authors" onClick={() => setMobileMenuOpen(false)} className="px-2 py-2 text-sm text-slate-600 hover:text-blue-600">Tác giả</Link>
              </div>
            </details>
            {user && (
              <>
                <Link to="/account" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-100">Tài khoản của tôi</Link>
                <Link to="/todos" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-100">
                  Quản lý công việc (Todo)
                </Link>
                <Link to="/orders" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-100">
                  Lịch sử đơn hàng
                </Link>
              </>
            )}
            {isAdmin && (
              <>
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-sm font-semibold text-purple-600 rounded-lg hover:bg-purple-50">Quản trị Admin Dashboard</Link>
                <Link to="/admin/accounts" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-sm font-semibold text-purple-600 rounded-lg hover:bg-purple-50">Quản lý tài khoản</Link>
                <Link to="/admin/coupons" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-sm font-semibold text-purple-600 rounded-lg hover:bg-purple-50">Mã giảm giá</Link>
              </>
            )}
            {user ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="text-left px-3 py-2 text-sm font-medium text-rose-600 rounded-lg hover:bg-rose-50"
              >
                Đăng xuất ({user.fullName})
              </button>
            ) : (
              <div className="pt-2 flex flex-col gap-2 border-t border-slate-100">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-center text-sm font-semibold text-slate-700 rounded-lg border">
                  Đăng nhập
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-center text-sm font-semibold text-white bg-blue-600 rounded-lg">
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

