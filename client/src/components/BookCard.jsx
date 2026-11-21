import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function BookCard({ book }) {
  const { addToCart } = useCart();
  const [toastMessage, setToastMessage] = useState(null);

  if (!book) return null;

  const formattedPrice = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(book.price);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const result = addToCart(book, 1);
    setToastMessage(result.message);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const isOutOfStock = book.stock <= 0;

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-blue-300 transition-all duration-300 flex flex-col overflow-hidden">
      
      {/* Toast thông báo nhanh */}
      {toastMessage && (
        <div className="absolute top-3 left-3 right-3 z-20 bg-slate-900/90 text-white text-xs font-semibold py-1.5 px-3 rounded-lg text-center backdrop-blur shadow-md animate-fade-in">
          {toastMessage}
        </div>
      )}

      {/* Ảnh bìa sách */}
      <Link to={`/books/${book._id}`} className="block relative aspect-3/4 overflow-hidden bg-slate-100">
        <img
          src={book.imageUrl || 'https://placehold.co/300x400?text=Book+Cover'}
          alt={book.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/300x400?text=Book+Cover';
          }}
        />

        {/* Huy hiệu Nổi bật */}
        {book.isFeatured && (
          <span className="absolute top-2.5 left-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
            <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            Nổi bật
          </span>
        )}

        {/* Trạng thái kho */}
        {isOutOfStock ? (
          <span className="absolute top-2.5 right-2.5 bg-rose-600/90 backdrop-blur text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
            Hết hàng
          </span>
        ) : (
          <span className="absolute top-2.5 right-2.5 bg-slate-900/60 backdrop-blur text-white text-[10px] font-medium px-2 py-0.5 rounded-md">
            Còn {book.stock}
          </span>
        )}
      </Link>

      {/* Nội dung chi tiết */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Thể loại */}
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-blue-600 tracking-wide uppercase">
              {book.category}
            </span>
          </div>

          {/* Tiêu đề sách */}
          <Link to={`/books/${book._id}`}>
            <h3 className="font-bold text-sm text-slate-800 line-clamp-2 hover:text-blue-600 transition-colors title-link leading-snug" title={book.title}>
              {book.title}
            </h3>
          </Link>

          {/* Tác giả */}
          <p className="text-xs text-slate-600 mt-1 line-clamp-1">
            Tác giả: <span className="font-medium text-slate-700">{book.author}</span>
          </p>
        </div>

        {/* Giá & Nút thêm giỏ */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-sm font-extrabold text-blue-600">
              {formattedPrice}
            </span>
          </div>

          <button
            onClick={handleAdd}
            disabled={isOutOfStock}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-600 cursor-not-allowed'
                : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white active:scale-95'
            }`}
            title={isOutOfStock ? 'Sách đã hết hàng' : 'Thêm sách vào giỏ hàng'}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="hidden sm:inline">Thêm giỏ</span>
          </button>
        </div>
      </div>
    </div>
  );
}

