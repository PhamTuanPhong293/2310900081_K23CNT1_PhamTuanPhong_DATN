import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookService } from '../services/bookService.js';
import BookCard from '../components/BookCard.jsx';

export default function Books() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });

  // Đọc bộ lọc từ URL
  const currentCategory = searchParams.get('category') || '';
  const currentSearch = searchParams.get('search') || '';
  const currentSort = searchParams.get('sort') || 'newest';
  const currentMinPrice = searchParams.get('minPrice') || '';
  const currentMaxPrice = searchParams.get('maxPrice') || '';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  // Tải danh sách thể loại
  useEffect(() => {
    async function fetchCategories() {
      try {
        const catList = await bookService.getCategories();
        setCategories(catList || []);
      } catch (err) {
        console.warn('Lỗi lấy danh mục thể loại:', err.message);
      }
    }
    fetchCategories();
  }, []);

  // Tải danh sách sách
  useEffect(() => {
    async function fetchBooks() {
      setLoading(true);
      setError(null);
      try {
        const res = await bookService.getBooks({
          search: currentSearch,
          category: currentCategory,
          minPrice: currentMinPrice,
          maxPrice: currentMaxPrice,
          sort: currentSort,
          page: currentPage,
          limit: 12,
        });
        setBooks(res.items || []);
        setPagination({
          page: res.page || 1,
          limit: res.limit || 12,
          total: res.total || 0,
          totalPages: res.totalPages || 1,
        });
      } catch (err) {
        setError(err.message || 'Không thể tải danh sách sách');
      } finally {
        setLoading(false);
      }
    }
    fetchBooks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentSearch, currentCategory, currentSort, currentMinPrice, currentMaxPrice, currentPage]);

  const updateFilter = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === '' || value === undefined) {
        newParams.delete(key);
      } else {
        newParams.set(key, value);
      }
    });
    if (!updates.page) {
      newParams.set('page', '1');
    }
    setSearchParams(newParams);
  };

  const handlePriceRangeChange = (min, max) => {
    updateFilter({ minPrice: min, maxPrice: max });
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Tiêu đề trang & Thanh tìm kiếm */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold mb-2">
              <span>📚</span> Kho Sách Trực Tuyến
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {currentSearch ? `Kết quả tìm kiếm: "${currentSearch}"` : 'Tất cả các đầu sách'}
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Hiển thị <strong className="text-blue-600 font-bold">{pagination.total}</strong> cuốn sách phong phú đa dạng thể loại
            </p>
          </div>

          {/* Ô tìm kiếm tại trang kho sách */}
          <div className="w-full md:w-80">
            <div className="relative">
              <input
                type="text"
                placeholder="Tìm theo tên sách, tác giả..."
                defaultValue={currentSearch}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    updateFilter({ search: e.target.value.trim() });
                  }
                }}
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 transition-all"
              />
              <svg className="w-4 h-4 text-slate-600 absolute left-3.5 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Khu vực lọc & Sắp xếp */}
      <div className="space-y-4">
        
        {/* Bộ lọc Thể loại (Tabs) */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              onClick={() => updateFilter({ category: '' })}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                !currentCategory
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
              }`}
            >
              Tất cả ({pagination.total})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => updateFilter({ category: cat })}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  currentCategory === cat
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sắp xếp */}
          <div className="flex items-center gap-2 text-xs shrink-0">
            <span className="font-semibold text-slate-600">Sắp xếp:</span>
            <select
              value={currentSort}
              onChange={(e) => updateFilter({ sort: e.target.value })}
              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-medium focus:outline-none focus:border-blue-500 shadow-2xs"
            >
              <option value="newest">Mới cập nhật</option>
              <option value="price_asc">Giá: Thấp đến Cao</option>
              <option value="price_desc">Giá: Cao đến Thấp</option>
            </select>
          </div>
        </div>

        {/* Lọc nhanh theo khoảng giá */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600 mr-1">Mức giá:</span>
          <button
            onClick={() => handlePriceRangeChange('', '')}
            className={`px-3 py-1 rounded-lg border transition-colors ${
              !currentMinPrice && !currentMaxPrice ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Tất cả mức giá
          </button>
          <button
            onClick={() => handlePriceRangeChange('0', '100000')}
            className={`px-3 py-1 rounded-lg border transition-colors ${
              currentMaxPrice === '100000' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Dưới 100.000₫
          </button>
          <button
            onClick={() => handlePriceRangeChange('100000', '200000')}
            className={`px-3 py-1 rounded-lg border transition-colors ${
              currentMinPrice === '100000' && currentMaxPrice === '200000' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            100.000₫ - 200.000₫
          </button>
          <button
            onClick={() => handlePriceRangeChange('200000', '')}
            className={`px-3 py-1 rounded-lg border transition-colors ${
              currentMinPrice === '200000' && !currentMaxPrice ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Trên 200.000₫
          </button>

          {(currentSearch || currentCategory || currentMinPrice || currentMaxPrice) && (
            <button
              onClick={() => {
                setSearchParams(new URLSearchParams());
              }}
              className="text-rose-600 hover:text-rose-700 font-semibold ml-2 underline"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Lưới sách hoặc trạng thái */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 animate-pulse">
              <div className="aspect-[3/4] bg-slate-200 rounded-xl"></div>
              <div className="h-4 bg-slate-200 rounded w-3/4"></div>
              <div className="h-3 bg-slate-100 rounded w-1/2"></div>
              <div className="h-5 bg-slate-200 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-rose-200 text-rose-600 font-semibold text-xs">
          {error}
        </div>
      ) : books.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <span className="text-4xl">📚</span>
          <h3 className="font-bold text-slate-800">Không tìm thấy cuốn sách nào phù hợp</h3>
          <p className="text-xs text-slate-600">Vui lòng thử tìm kiếm với từ khóa khác hoặc bỏ các tiêu chí lọc.</p>
          <button
            onClick={() => setSearchParams(new URLSearchParams())}
            className="mt-2 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-colors"
          >
            Xem toàn bộ kho sách
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {books.map((book) => (
            <BookCard key={book._id} book={book} />
          ))}
        </div>
      )}

      {/* Phân trang */}
      {pagination.totalPages > 1 && (
        <div className="pt-6 flex items-center justify-center gap-2">
          <button
            disabled={pagination.page <= 1}
            onClick={() => updateFilter({ page: pagination.page - 1 })}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ← Trước
          </button>

          {[...Array(pagination.totalPages)].map((_, i) => {
            const p = i + 1;
            return (
              <button
                key={p}
                onClick={() => updateFilter({ page: p })}
                className={`w-9 h-9 text-xs font-bold rounded-xl transition-colors ${
                  pagination.page === p
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {p}
              </button>
            );
          })}

          <button
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => updateFilter({ page: pagination.page + 1 })}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Sau →
          </button>
        </div>
      )}
    </div>
  );
}

