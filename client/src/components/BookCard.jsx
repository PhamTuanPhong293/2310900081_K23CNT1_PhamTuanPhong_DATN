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
  const originalPrice = Number(book.originalPrice);
  const hasDiscount = Number.isFinite(originalPrice) && originalPrice > Number(book.price);
  const discountPercent = hasDiscount ? Math.round((1 - Number(book.price) / originalPrice) * 100) : 0;
  const formattedOriginalPrice = hasDiscount ? new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(originalPrice) : '';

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
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-amber-100/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-xl">
      
      {/* Toast thông báo nhanh */}
      {toastMessage && (
        <div className="absolute top-3 left-3 right-3 z-20 bg-slate-900/90 text-white text-xs font-semibold py-1.5 px-3 rounded-lg text-center backdrop-blur shadow-md animate-fade-in">
          {toastMessage}
        </div>
      )}

      {/* Ảnh bìa sách */}
      <Link to={`/books/${book._id}`} className="relative block aspect-[3/4] overflow-hidden bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500">
        <img
          src={book.imageUrl || 'https://placehold.co/300x400?text=Book+Cover'}
          alt={book.title}
          loading="lazy"
          className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/300x400?text=Book+Cover';
          }}
        />

        {/* Huy hiệu Nổi bật */}
        {hasDiscount && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
            -{discountPercent}%
          </span>
        )}

        {book.isFeatured && (
          <span className={`absolute ${hasDiscount ? 'top-9' : 'top-2.5'} left-2.5 flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm`}>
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
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
        <div>
          {/* Thể loại */}
          <div className="flex items-center justify-between mb-1.5">
            <span className="truncate text-[10px] font-extrabold uppercase tracking-wider text-amber-700 sm:text-[11px]">
              {book.category}
            </span>
          </div>

          {/* Tiêu đề sách */}
          <Link to={`/books/${book._id}`}>
            <h3 className="line-clamp-2 min-h-10 text-[13px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-amber-800 sm:text-sm" title={book.title}>
              {book.title}
            </h3>
          </Link>

          {/* Tác giả */}
          <p className="mt-1 line-clamp-1 text-[11px] text-slate-500 sm:text-xs">
            {book.author}
          </p>
        </div>

        {/* Giá & Nút thêm giỏ */}
        <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-amber-100 pt-3 sm:mt-4 sm:gap-2">
          <div className="flex min-w-0 flex-col items-start">
            <span className="text-xs font-extrabold leading-tight text-blue-700 sm:text-sm">
              {formattedPrice}
            </span>
            {hasDiscount && (
              <span className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] leading-tight text-slate-500 sm:text-[11px]">
                <del>{formattedOriginalPrice}</del>
                <span className="font-bold text-rose-600">-{discountPercent}%</span>
              </span>
            )}
          </div>

          <button
            onClick={handleAdd}
            disabled={isOutOfStock}
            className={`flex min-h-9 shrink-0 items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:gap-1.5 sm:px-3 sm:text-xs ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-600 cursor-not-allowed'
                : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white active:scale-95'
            }`}
            title={isOutOfStock ? 'Sách đã hết hàng' : 'Thêm sách vào giỏ hàng'}
            aria-label={isOutOfStock ? `${book.title} đã hết hàng` : `Thêm ${book.title} vào giỏ hàng`}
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

