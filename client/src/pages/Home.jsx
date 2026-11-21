import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookService } from '../services/bookService.js';
import BookCard from '../components/BookCard.jsx';

export default function Home() {
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [newestBooks, setNewestBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true);
      try {
        const [featuredRes, newestRes, catRes] = await Promise.all([
          bookService.getBooks({ featured: true, limit: 4 }),
          bookService.getBooks({ sort: 'newest', limit: 8 }),
          bookService.getCategories(),
        ]);
        setFeaturedBooks(featuredRes.items || []);
        setNewestBooks(newestRes.items || []);
        setCategories(catRes || []);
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

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-indigo-700 to-purple-800 text-white p-8 sm:p-14 shadow-xl shadow-blue-900/10">
        <div className="relative z-10 max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            Tích hợp Chatbot AI Gemini 2.0 & Quản lý Todo
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Nâng tầm tri thức <br />
            <span className="text-amber-400">Chọn sách thông minh</span> cùng AI
          </h1>

          <p className="text-sm sm:text-base text-blue-100 max-w-xl leading-relaxed">
            Hàng ngàn đầu sách chọn lọc phong phú. Nhận gợi ý sách được cá nhân hóa qua trợ lý AI và theo dõi mục tiêu đọc sách mỗi ngày.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <Link
              to="/books"
              className="px-7 py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-sm rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <span>Vào kho sách ngay</span>
              <span>→</span>
            </Link>
            <Link
              to="/todos"
              className="px-6 py-3.5 bg-white/10 hover:bg-white/20 backdrop-blur border border-white/20 text-white font-bold text-sm rounded-xl transition-all"
            >
              Lên lịch đọc sách
            </Link>
          </div>

          <div className="pt-2 flex items-center gap-6 text-xs text-blue-200">
            <span>✓ Giao hàng toàn quốc</span>
            <span>✓ Hỗ trợ tư vấn 24/7</span>
            <span>✓ Đổi trả miễn phí 7 ngày</span>
          </div>
        </div>

        {/* Nền hiệu ứng trang trí */}
        <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
      </section>

      {/* 2. Danh Mục Thể Loại Nổi Bật (Category Highlights) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Khám Phá Theo Thể Loại</h2>
            <p className="text-xs text-slate-600 mt-0.5">Tìm kiếm tác phẩm theo lĩnh vực bạn quan tâm</p>
          </div>
          <Link to="/books" className="text-xs font-bold text-blue-600 hover:underline">
            Xem tất cả thể loại →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat}
              to={`/books?category=${encodeURIComponent(cat)}`}
              className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-blue-400 transition-all group flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                {categoryIcons[cat] || '📚'}
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition-colors">
                  {cat}
                </h3>
                <span className="text-[11px] text-slate-600 font-medium">Khám phá sách</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Sách Nổi Bật & Bán Chạy (Featured Books) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>🔥</span> Sách Nổi Bật & Bán Chạy
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">Những cuốn sách được độc giả yêu thích và đánh giá 5 sao</p>
          </div>
          <Link to="/books" className="text-xs font-bold text-blue-600 hover:underline">
            Xem thêm trong kho sách →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 animate-pulse">
                <div className="aspect-3/4 bg-slate-200 rounded-xl"></div>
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
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Sách Mới Cập Nhật
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">Những tác phẩm mới nhất vừa được đưa vào kho</p>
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
                <div className="aspect-3/4 bg-slate-200 rounded-xl"></div>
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
