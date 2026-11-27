import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E0D8] bg-[#F1F0EC] text-[#65594D] shadow-md shadow-[#65594D]/10 transition-transform group-hover:scale-105">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight text-[#51483F] transition-colors group-hover:text-[#765F49]">
                Sách Nhà
              </span>
              <span className="text-[10px] text-slate-600 font-medium -mt-1 hidden sm:inline">Sách giấy chọn lọc, giao tận nhà</span>
            </div>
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

            <Link
              to="/books"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === '/books' ? 'text-blue-600 bg-blue-50' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              Kho sách
            </Link>
            <Link to="/categories" className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-slate-50">Thể loại</Link>
            <Link to="/authors" className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-slate-50">Tác giả</Link>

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
              <div className="relative group">
                <div className="flex items-center gap-2 pl-2 cursor-pointer py-1.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-sm">
                    {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="hidden xl:flex flex-col text-left">
                    <span className="text-xs font-semibold text-slate-800 line-clamp-1 max-w-[120px]">{user.fullName}</span>
                    <span className="text-[10px] text-slate-600">{user.role}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="hidden sm:inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium ml-2 px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                    title="Đăng xuất"
                  >
                    Đăng xuất
                  </button>
                </div>
                <Link to="/account" className="hidden group-hover:block absolute right-16 top-full whitespace-nowrap rounded-lg border bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg hover:text-blue-600">Tài khoản của tôi</Link>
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
            <Link to="/books" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-100">
              Kho sách
            </Link>
            <Link to="/categories" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-100">Thể loại sách</Link>
            <Link to="/authors" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-100">Tác giả</Link>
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

