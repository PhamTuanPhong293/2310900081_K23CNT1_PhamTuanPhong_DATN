import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookService } from '../services/bookService.js';
import BookCard from '../components/BookCard.jsx';

export default function Home() {
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [newestBooks, setNewestBooks] = useState([]);
  const [saleBooks, setSaleBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true);
      try {
        const [featuredRes, newestRes, catRes, saleRes] = await Promise.all([
          bookService.getBooks({ featured: true, limit: 4 }),
          bookService.getBooks({ sort: 'newest', limit: 8 }),
          bookService.getCategories(),
          bookService.getBooks({ limit: 50 }),
        ]);
        setFeaturedBooks(featuredRes.items || []);
        setNewestBooks(newestRes.items || []);
        setCategories(catRes || []);
        setSaleBooks((saleRes.items || [])
          .filter((book) => book.stock > 0 && Number(book.originalPrice) > Number(book.price))
          .sort((a, b) => ((b.originalPrice - b.price) / b.originalPrice) - ((a.originalPrice - a.price) / a.originalPrice))
          .slice(0, 8));
      } catch (err) {
        console.warn('Lỗi tải dữ liệu trang chủ:', err.message);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  const categoryIcons = {
    'Lập trình': '💻',
    'Văn học': '📖',
    'Kinh tế': '📈',
    'Kỹ năng': '🎯',
    'Khoa học': '🔬',
  };
  const maxDiscountPercent = saleBooks.reduce((max, book) => Math.max(max, Math.round((1 - book.price / book.originalPrice) * 100)), 0);

  return (
    <div className="space-y-14 pb-16 sm:space-y-16 sm:pb-20">
      
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-100 bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50 p-8 text-slate-900 shadow-xl shadow-amber-900/5 sm:p-12 lg:p-14">
        <div className="relative z-10 grid items-center gap-8 md:grid-cols-12">
          <div className="space-y-5 md:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-amber-900">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            Sách giấy chọn lọc · Giao tận nhà
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Chọn cuốn sách hay <br />
            <span className="text-blue-700">Nhận sách tận nhà</span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Khám phá sách bản in theo thể loại, xem thông tin từng cuốn và đặt mua trực tuyến. Trợ lý Sách Nhà luôn sẵn sàng giúp bạn chọn sách phù hợp.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <Link
              to="/books"
              className="flex items-center gap-2 rounded-xl bg-blue-700 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-xl"
            >
              <span>Khám phá kho sách</span>
              <span>→</span>
            </Link>
            <Link
              to="/categories"
              className="rounded-xl border border-slate-300 bg-white/80 px-6 py-3.5 text-sm font-bold text-slate-700 transition-all hover:border-blue-300 hover:bg-white hover:text-blue-700"
            >
              Xem theo thể loại
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-slate-600">
            <span>✓ Sách bản in</span>
            <span>✓ Đặt mua trực tuyến</span>
            <span>✓ Giao sách tận nhà</span>
          </div>
          </div>

          <div className="relative hidden h-72 items-center justify-center md:col-span-5 md:flex" aria-hidden="true">
            <div className="absolute h-64 w-64 rounded-full bg-amber-200/50 blur-2xl" />
            <div className="absolute left-7 top-12 z-10 h-52 w-36 -rotate-12 overflow-hidden rounded-xl border-4 border-white bg-white shadow-xl">
              {featuredBooks[1]?.imageUrl ? <img src={featuredBooks[1].imageUrl} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center bg-emerald-100 text-5xl">📗</div>}
            </div>
            <div className="absolute right-7 top-12 z-10 h-52 w-36 rotate-12 overflow-hidden rounded-xl border-4 border-white bg-white shadow-xl">
              {featuredBooks[2]?.imageUrl ? <img src={featuredBooks[2].imageUrl} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center bg-rose-100 text-5xl">📕</div>}
            </div>
            <div className="absolute top-3 z-20 h-60 w-40 overflow-hidden rounded-xl border-4 border-white bg-white shadow-2xl">
              {featuredBooks[0]?.imageUrl ? <img src={featuredBooks[0].imageUrl} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center bg-blue-100 text-6xl">📘</div>}
            </div>
            <div className="absolute bottom-0 z-30 rounded-full border border-slate-100 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-lg">
              📦 Đặt sách · Nhận tại nhà
            </div>
          </div>
        </div>

        {/* Nền hiệu ứng trang trí */}
        <div className="pointer-events-none absolute -bottom-16 -right-10 h-80 w-80 rounded-full bg-blue-200/30 blur-3xl" />
      </section>

      {/* 2. Chương trình ưu đãi */}
      <section className="space-y-4" aria-label="Chương trình ưu đãi">
        <Link to="/sale" aria-label="Mở trang sách giảm giá Giáng sinh" className="group block overflow-hidden rounded-3xl shadow-lg shadow-rose-900/10 ring-1 ring-rose-900/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-300">
          <div className="aspect-[1.55/1] sm:aspect-[2.4/1] lg:aspect-[3/1]">
            <img src="/images/campaigns/giang-sinh-sale-2026.png" alt="Giáng sinh rộn ràng — săn sale sách hay, ưu đãi lên đến 50%, áp dụng đến hết 25/12" loading="eager" className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.01]" />
          </div>
        </Link>

        <div className="grid gap-3 sm:grid-cols-3">
          <Link to="/sale" className="group flex min-h-24 items-center gap-3 rounded-2xl border border-rose-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-2xl">🏷️</span>
            <span><strong className="block text-sm text-slate-900 group-hover:text-rose-700">Sách đang giảm giá</strong><span className="mt-1 block text-xs text-slate-500">{saleBooks.length ? `Ưu đãi đến ${maxDiscountPercent}%` : 'Xem các mức giá tốt trong kho'}</span></span>
          </Link>
          <Link to="/books?maxPrice=150000" className="group flex min-h-24 items-center gap-3 rounded-2xl border border-amber-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-md">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-2xl">💛</span>
            <span><strong className="block text-sm text-slate-900 group-hover:text-amber-700">Sách dưới 150.000đ</strong><span className="mt-1 block text-xs text-slate-500">Tìm cuốn sách hợp túi tiền</span></span>
          </Link>
          <Link to="/books?featured=true" className="group flex min-h-24 items-center gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl">⭐</span>
            <span><strong className="block text-sm text-slate-900 group-hover:text-blue-700">Sách được tuyển chọn</strong><span className="mt-1 block text-xs text-slate-500">Gợi ý nổi bật từ Sách Nhà</span></span>
          </Link>
        </div>
      </section>

      {/* 3. Sách đang giảm giá */}
      <section id="sach-giam-gia" className="scroll-mt-24 space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-rose-600">Giá ưu đãi có thật</p>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 sm:text-2xl"><span aria-hidden="true">🔥</span> Sách đang giảm giá</h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">Chỉ hiển thị sách có giá gốc cao hơn giá bán hiện tại</p>
          </div>
          <Link to="/sale" className="shrink-0 rounded-full px-2 py-1 text-[11px] font-bold text-rose-700 transition hover:bg-rose-50 sm:text-xs">Xem tất cả ưu đãi →</Link>
        </div>
        {saleBooks.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {saleBooks.slice(0, 4).map((book) => <BookCard key={book._id} book={book} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-rose-200 bg-rose-50/50 p-6 text-center text-sm text-slate-600">Hiện chưa có sách đang giảm giá. Hãy ghé lại để xem các ưu đãi mới.</div>
        )}
      </section>

      {/* 4. Danh Mục Thể Loại Nổi Bật (Category Highlights) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-700">Chọn theo sở thích</p>
            <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">Khám phá thể loại</h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">Tìm cuốn sách phù hợp với điều bạn quan tâm</p>
          </div>
          <Link to="/categories" className="shrink-0 rounded-full px-2 py-1 text-[11px] font-bold text-blue-700 transition hover:bg-blue-50 hover:text-blue-800 sm:text-xs">
            Xem tất cả thể loại →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat}
              to={`/books?category=${encodeURIComponent(cat)}`}
              className="group flex items-center gap-3 rounded-2xl border border-amber-100/80 bg-white p-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 sm:gap-4 sm:p-5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl transition group-hover:scale-105 group-hover:bg-amber-100 sm:h-12 sm:w-12 sm:text-2xl">
                {categoryIcons[cat] || '📚'}
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-xs font-bold text-slate-800 transition-colors group-hover:text-amber-800 sm:text-sm">
                  {cat}
                </h3>
                <span className="mt-0.5 block text-[10px] font-medium text-slate-500 sm:text-[11px]">Khám phá sách</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Sách Nổi Bật & Bán Chạy (Featured Books) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-700">Được Sách Nhà tuyển chọn</p>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
              <span aria-hidden="true">⭐</span> Sách nổi bật
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">Những cuốn sách được Sách Nhà giới thiệu</p>
          </div>
          <Link to="/books" className="shrink-0 rounded-full px-2 py-1 text-[11px] font-bold text-blue-700 transition hover:bg-blue-50 hover:text-blue-800 sm:text-xs">
            Xem thêm trong kho sách →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 animate-pulse">
              <div className="aspect-[3/4] bg-slate-200 rounded-xl"></div>
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-3 bg-slate-100 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredBooks.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Giới thiệu 2 Tính Năng Đột Phá: AI Chatbot & Todo Manager */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Box 1: Chatbot AI */}
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-blue-200/80 rounded-3xl p-6 sm:p-8 space-y-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl shadow-md shadow-blue-500/20">
            🤖
          </div>
          <h3 className="text-xl font-extrabold text-slate-900">
            Trợ Lý AI Tư Vấn Sách 24/7
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Bạn chưa biết nên bắt đầu đọc từ cuốn sách nào? Hãy bấm vào nút chat tròn ở góc phải màn hình, trợ lý AI Google Gemini sẽ phân tích nhu cầu và gợi ý tác phẩm hoàn hảo nhất cho bạn.
          </p>
          <div className="pt-2">
            <span className="inline-block text-xs font-bold text-blue-600 bg-white px-3.5 py-1.5 rounded-xl border border-blue-200 shadow-2xs">
              ⚡ Phản hồi siêu nhanh với Gemini 2.0
            </span>
          </div>
        </div>

        {/* Box 2: Todo Manager */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 rounded-3xl p-6 sm:p-8 space-y-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-2xl shadow-md shadow-emerald-500/20">
            📋
          </div>
          <h3 className="text-xl font-extrabold text-slate-900">
            Quản Lý Kế Hoạch Đọc Sách
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Rèn luyện thói quen đọc sách hàng ngày với phân hệ Quản lý công việc (Todo List). Lên lịch đọc từng chương sách, theo dõi tiến độ hoàn thành từ Chờ xử lý đến Đã xong.
          </p>
          <div className="pt-2">
            <Link
              to="/todos"
              className="inline-block text-xs font-bold text-emerald-700 bg-white px-3.5 py-1.5 rounded-xl border border-emerald-200 shadow-2xs hover:bg-emerald-50 transition-colors"
            >
              Trải nghiệm Todo ngay →
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Sách Mới Cập Nhật */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-700">Vừa cập nhật</p>
            <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              Sách mới về
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">Các đầu sách vừa được bổ sung vào cửa hàng</p>
          </div>
          <Link
            to="/books"
            className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl text-xs font-bold transition-all"
          >
            Vào kho xem tất cả sách →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 animate-pulse">
              <div className="aspect-[3/4] bg-slate-200 rounded-xl"></div>
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {newestBooks.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* 6. Call To Action Footer Banner */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 text-center space-y-4 shadow-xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold">Bạn đã sẵn sàng bước vào thế giới tri thức?</h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
          Khám phá trọn bộ kho sách phong phú, đặt hàng tiện lợi và bắt đầu hành trình nâng tầm bản thân ngay hôm nay.
        </p>
        <div className="pt-2">
          <Link
            to="/books"
            className="inline-block px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm rounded-xl shadow-lg transition-all"
          >
            Khám phá trọn bộ kho sách
          </Link>
        </div>
      </section>
    </div>
  );
}
