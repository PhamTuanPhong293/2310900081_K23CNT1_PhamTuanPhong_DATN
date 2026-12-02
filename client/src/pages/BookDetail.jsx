import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { bookService } from '../services/bookService.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import BookCard from '../components/BookCard.jsx';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const isLoggedIn = Boolean(user);

  const [book, setBook] = useState(null);
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [seriesBooks, setSeriesBooks] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [warningMessage, setWarningMessage] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);

  // Tab điều hướng: 'desc' | 'info' | 'reviews'
  const [activeTab, setActiveTab] = useState('desc');

  // Đánh giá (Reviews)
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(null);
  const [reviewError, setReviewError] = useState(null);

  // Tải chi tiết sách
  const loadBook = useCallback(async () => {
    setLoading(true);
    setError(null);
    setQuantity(1);
    try {
      const data = await bookService.getBookById(id);
      setBook(data);
      setActiveImageIndex(0);

      if (data.category) {
        const res = await bookService.getBooks({ category: data.category, limit: 4 });
        setRelatedBooks((res.items || []).filter((b) => b._id !== data._id));
      }
      if (data.seriesTitle) {
        const seriesRes = await bookService.getBooks({ seriesTitle: data.seriesTitle, limit: 20 });
        setSeriesBooks((seriesRes.items || []).filter((b) => b._id !== data._id).sort((a, b) => (a.volumeNumber || 0) - (b.volumeNumber || 0)));
      } else {
        setSeriesBooks([]);
      }
    } catch (err) {
      setError(err.message || 'Không tìm thấy sách yêu cầu');
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Tải danh sách đánh giá
  const loadReviews = useCallback(async () => {
    if (!id) return;
    setReviewsLoading(true);
    try {
      const data = await bookService.getBookReviews(id);
      setReviews(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn('Không thể tải đánh giá:', err.message);
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBook();
    loadReviews();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [loadBook, loadReviews]);

  // ─── Xử lý chọn số lượng có giới hạn tồn kho nghiêm ngặt ──────────────────────
  const handleQuantityChange = (newVal) => {
    if (!book) return;
    const maxStock = book.stock || 0;
    if (maxStock <= 0) {
      setQuantity(0);
      return;
    }

    let parsed = parseInt(newVal, 10);
    if (isNaN(parsed) || parsed < 1) {
      parsed = 1;
    }

    if (parsed > maxStock) {
      parsed = maxStock;
      setWarningMessage(`Số lượng chọn đã đạt mức tối đa theo tồn kho (${maxStock} cuốn)`);
      setTimeout(() => setWarningMessage(null), 3000);
    } else {
      setWarningMessage(null);
    }

    setQuantity(parsed);
  };

  const handleAddToCart = () => {
    if (!book || book.stock <= 0) return;
    const boundedQty = Math.max(1, Math.min(quantity, book.stock));
    const res = addToCart(book, boundedQty);
    setMessage(res.message);
    setTimeout(() => setMessage(null), 3000);
  };

  const handleBuyNow = () => {
    if (!book || book.stock <= 0) return;
    const boundedQty = Math.max(1, Math.min(quantity, book.stock));
    addToCart(book, boundedQty);
    navigate('/cart');
  };

  // ─── Xử lý gửi đánh giá ───────────────────────────────────────────────────────
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    setReviewError(null);
    setReviewSuccess(null);
    try {
      await bookService.addBookReview(book._id, {
        rating: Number(ratingInput),
        comment: commentInput.trim(),
      });
      setReviewSuccess('Cảm ơn bạn đã gửi đánh giá cho cuốn sách này!');
      setCommentInput('');
      setTimeout(() => setReviewSuccess(null), 4000);
      // Tải lại đánh giá và thông tin sách để cập nhật rating trung bình
      loadReviews();
      const updatedBook = await bookService.getBookById(book._id);
      setBook(updatedBook);
    } catch (err) {
      setReviewError(err.message || 'Không thể gửi đánh giá');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="py-16 text-center bg-white rounded-3xl border border-slate-200">
        <span className="text-4xl">⚠️</span>
        <h2 className="text-lg font-bold text-slate-800 mt-2">Không tìm thấy thông tin sách</h2>
        <p className="text-xs text-slate-600 mt-1">{error || 'Sách có thể đã bị gỡ hoặc đường dẫn không đúng.'}</p>
        <Link to="/" className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl">
          Quay về Trang chủ
        </Link>
      </div>
    );
  }

  const isOutOfStock = (book.stock ?? 0) <= 0;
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
  const galleryImages = [...new Set([book.imageUrl, ...(Array.isArray(book.images) ? book.images : [])].filter(Boolean))];
  const activeImage = galleryImages[activeImageIndex] || book.imageUrl || 'https://placehold.co/300x400?text=Book+Cover';
  const visibleGalleryImages = galleryImages.length > 4 ? galleryImages.slice(0, 3) : galleryImages;

  return (
    <div className="space-y-10 pb-16">
      
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-blue-600 transition-colors">Trang chủ</Link>
        <span>/</span>
        <Link to={`/books?category=${encodeURIComponent(book.category)}`} className="hover:text-blue-600 transition-colors">
          {book.category}
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-medium truncate max-w-xs">{book.title}</span>
      </nav>

      {/* Chi tiết sách Top Block */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
        
        {/* Ảnh bìa sách */}
        <div className="md:col-span-5 flex flex-col items-center gap-4">
          <button type="button" onClick={() => setGalleryOpen(true)} aria-label="Mở ảnh sách" className="w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden shadow-md border border-slate-100 bg-slate-50 relative group cursor-zoom-in">
            <img
              src={activeImage}
              alt={`${book.title} – ảnh ${activeImageIndex + 1}`}
              className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://placehold.co/300x400?text=Book+Cover';
              }}
            />
            {book.isFeatured && (
              <span className="absolute top-3 left-3 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                ⭐ Nổi Bật
              </span>
            )}
          </button>
          {galleryImages.length > 1 && (
            <div className="grid w-full max-w-sm grid-cols-4 gap-2" aria-label="Ảnh khác của sách">
              {visibleGalleryImages.map((image, index) => (
                <button key={`${image}-${index}`} type="button" onClick={() => setActiveImageIndex(index)} aria-label={`Xem ảnh ${index + 1}`} aria-pressed={activeImageIndex === index} className={`relative aspect-[3/4] overflow-hidden rounded-lg border bg-white p-1 ${activeImageIndex === index ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200 hover:border-blue-300'}`}>
                  <img src={image} alt={`${book.title} – ảnh ${index + 1}`} className="h-full w-full object-contain" />
                </button>
              ))}
              {galleryImages.length > 4 && (
                <button type="button" onClick={() => setGalleryOpen(true)} className="aspect-[3/4] rounded-lg bg-slate-800 text-white hover:bg-slate-700 flex flex-col items-center justify-center font-bold">
                  <span className="text-xl">+{galleryImages.length - 3}</span><span className="text-[10px] font-medium">Xem tất cả</span>
                </button>
              )}
            </div>
          )}
          {galleryOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="Thư viện ảnh sách" onClick={() => setGalleryOpen(false)}>
              <button type="button" onClick={() => setGalleryOpen(false)} aria-label="Đóng thư viện ảnh" className="absolute right-4 top-4 z-10 rounded-full bg-white/15 px-4 py-2 text-2xl text-white hover:bg-white/25">×</button>
              <div className="flex max-h-full w-full max-w-5xl flex-col items-center gap-4" onClick={(event) => event.stopPropagation()}>
                <div className="flex min-h-0 w-full flex-1 items-center justify-center gap-3">
                  {galleryImages.length > 1 && <button type="button" onClick={() => setActiveImageIndex((activeImageIndex - 1 + galleryImages.length) % galleryImages.length)} aria-label="Ảnh trước" className="rounded-full bg-white/15 px-4 py-3 text-2xl text-white hover:bg-white/25">‹</button>}
                  <img src={activeImage} alt={`${book.title} – ảnh ${activeImageIndex + 1}`} className="max-h-[72vh] max-w-[78vw] rounded-lg object-contain" />
                  {galleryImages.length > 1 && <button type="button" onClick={() => setActiveImageIndex((activeImageIndex + 1) % galleryImages.length)} aria-label="Ảnh tiếp theo" className="rounded-full bg-white/15 px-4 py-3 text-2xl text-white hover:bg-white/25">›</button>}
                </div>
                <p className="text-sm font-medium text-white">Ảnh {activeImageIndex + 1} / {galleryImages.length}</p>
                <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
                  {galleryImages.map((image, index) => <button key={`${image}-modal-${index}`} type="button" onClick={() => setActiveImageIndex(index)} aria-label={`Chọn ảnh ${index + 1}`} className={`h-16 w-12 shrink-0 overflow-hidden rounded border-2 ${activeImageIndex === index ? 'border-white' : 'border-white/30 opacity-70'}`}><img src={image} alt="" className="h-full w-full object-contain" /></button>)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Thông tin chính & Mua hàng */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            
            {/* Category badge */}
            <div className="flex items-center gap-2">
              <span className="inline-block px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg uppercase tracking-wider">
                {book.category}
              </span>
              {book.ratingAvg > 0 && (
                <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md text-xs font-bold">
                  <span>★</span>
                  <span>{book.ratingAvg.toFixed(1)}</span>
                  <span className="text-slate-400 font-normal">({book.ratingCount || reviews.length})</span>
                </div>
              )}
            </div>

            {/* Tiêu đề sách */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              {book.title}
            </h1>
            {(book.seriesTitle || book.volumeNumber) && (
              <p className="text-sm font-semibold text-indigo-700">
                {book.seriesTitle || 'Bộ sách'}{book.volumeNumber ? ` · Tập ${book.volumeNumber}` : ''}
              </p>
            )}

            {/* Tác giả & Tồn kho */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pb-3 border-b border-slate-100">
              <p>Tác giả: <strong className="text-slate-800 font-semibold">{book.author}</strong></p>
              <span>•</span>
              <p>
                Tình trạng:{' '}
                {isOutOfStock ? (
                  <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded">Hết hàng</span>
                ) : (
                  <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                    Còn {book.stock} cuốn trong kho
                  </span>
                )}
              </p>
              {book.soldCount > 0 && (
                <>
                  <span>•</span>
                  <p className="text-slate-500">Đã bán: <strong className="text-slate-700">{book.soldCount}</strong> cuốn</p>
                </>
              )}
            </div>

            {/* Giá sách */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-3xl font-extrabold text-blue-600">{formattedPrice}</span>
              {hasDiscount && <><del className="text-sm text-slate-500">{formattedOriginalPrice}</del><span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-extrabold text-rose-700">-{discountPercent}%</span></>}
              <span className="text-xs text-slate-500 font-medium">Đã bao gồm thuế VAT</span>
            </div>

            {/* Giới thiệu ngắn tóm tắt */}
            <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
              {book.description || 'Chưa có thông tin mô tả chi tiết cho tựa sách này.'}
            </p>
          </div>

          {/* Chọn số lượng & Hành động mua hàng */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            
            {/* Thông báo thông tin & cảnh báo */}
            {message && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold py-2 px-3 rounded-xl animate-fade-in">
                ✓ {message}
              </div>
            )}
            {warningMessage && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold py-2 px-3 rounded-xl animate-fade-in">
                ⚠️ {warningMessage}
              </div>
            )}

            {!isOutOfStock ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-slate-700">Số lượng:</span>
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                      className="w-9 h-9 flex items-center justify-center hover:bg-slate-200 text-slate-700 font-bold disabled:opacity-40 transition-colors"
                      title="Giảm số lượng"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={book.stock}
                      value={quantity}
                      onChange={(e) => handleQuantityChange(e.target.value)}
                      className="w-14 h-9 text-center text-xs font-bold text-slate-800 bg-white border-x border-slate-200 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={quantity >= book.stock}
                      className="w-9 h-9 flex items-center justify-center hover:bg-slate-200 text-slate-700 font-bold disabled:opacity-40 transition-colors"
                      title="Tăng số lượng"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-slate-400">
                    (Tối đa {book.stock} cuốn)
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl text-center">
                Cuốn sách này tạm thời hết hàng. Vui lòng quay lại sau!
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-1 py-3 px-6 rounded-xl font-bold text-xs sm:text-sm bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-600 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                Thêm vào giỏ hàng
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className="flex-1 py-3 px-6 rounded-xl font-bold text-xs sm:text-sm bg-blue-600 text-white hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-500/20"
              >
                Mua ngay
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── TAB SECTION: MÔ TẢ / THÔNG TIN CHI TIẾT / ĐÁNH GIÁ ──────────────── */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Tab Headers */}
        <div className="flex border-b border-slate-200 bg-slate-50/70 px-4 sm:px-8 gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('desc')}
            className={`py-4 px-4 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'desc'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs rounded-t-xl -mb-px'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            📖 Giới thiệu & Mô tả
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`py-4 px-4 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'info'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs rounded-t-xl -mb-px'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            📋 Thông tin chi tiết (ISBN, NXB, Trang)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`py-4 px-4 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'reviews'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs rounded-t-xl -mb-px'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            ⭐ Đánh giá & Nhận xét ({reviews.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 sm:p-8">
          
          {/* TAB 1: MÔ TẢ NỘI DUNG */}
          {activeTab === 'desc' && (
            <div className="space-y-4 max-w-3xl">
              <h3 className="text-base font-extrabold text-slate-900">Tóm tắt nội dung tác phẩm</h3>
              <div className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-3 whitespace-pre-wrap">
                {book.description || 'Chưa có nội dung mô tả chi tiết.'}
              </div>
            </div>
          )}

          {/* TAB 2: THÔNG TIN CHI TIẾT (ISBN, NXB, SỐ TRANG) */}
          {activeTab === 'info' && (
            <div className="max-w-2xl space-y-4">
              <h3 className="text-base font-extrabold text-slate-900">Bảng thông số kỹ thuật sách</h3>
              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="flex py-3 px-4 bg-slate-50/50">
                  <span className="w-40 font-semibold text-slate-500">Mã ISBN</span>
                  <span className="font-mono font-bold text-slate-800">
                    {book.isbn || 'Chưa cập nhật'}
                  </span>
                </div>
                <div className="flex py-3 px-4">
                  <span className="w-40 font-semibold text-slate-500">Nhà xuất bản</span>
                  <span className="font-bold text-slate-800">
                    {book.publisher || 'Chưa cập nhật'}
                  </span>
                </div>
                <div className="flex py-3 px-4 bg-slate-50/50">
                  <span className="w-40 font-semibold text-slate-500">Năm xuất bản</span>
                  <span className="text-slate-800">
                    {book.publishedYear || 'Chưa cập nhật'}
                  </span>
                </div>
                <div className="flex py-3 px-4">
                  <span className="w-40 font-semibold text-slate-500">Số trang</span>
                  <span className="font-bold text-slate-800">
                    {book.pages ? `${book.pages} trang` : 'Chưa cập nhật'}
                  </span>
                </div>
                <div className="flex py-3 px-4 bg-slate-50/50">
                  <span className="w-40 font-semibold text-slate-500">Ngôn ngữ</span>
                  <span className="text-slate-800">
                    {book.language || 'Tiếng Việt'}
                  </span>
                </div>
                <div className="flex py-3 px-4">
                  <span className="w-40 font-semibold text-slate-500">Thể loại sách</span>
                  <span className="text-blue-600 font-semibold">
                    {book.category}
                  </span>
                </div>
                <div className="flex py-3 px-4 bg-slate-50/50">
                  <span className="w-40 font-semibold text-slate-500">Tác giả</span>
                  <span className="text-slate-800 font-medium">
                    {book.author}
                  </span>
                </div>
                <div className="flex py-3 px-4">
                  <span className="w-40 font-semibold text-slate-500">Hình thức bìa</span>
                  <span className="text-slate-800">{book.coverType || 'Chưa cập nhật'}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ĐÁNH GIÁ (SAO, BÌNH LUẬN) */}
          {activeTab === 'reviews' && (
            <div className="space-y-8 max-w-3xl">
              
              {/* Tổng quan xếp hạng */}
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                <div className="space-y-1">
                  <div className="text-4xl font-extrabold text-slate-900">
                    {(book.ratingAvg || 5).toFixed(1)}
                    <span className="text-base text-slate-400 font-normal"> / 5.0</span>
                  </div>
                  <div className="text-amber-500 text-lg">
                    {'★'.repeat(Math.round(book.ratingAvg || 5))}
                    {'☆'.repeat(5 - Math.round(book.ratingAvg || 5))}
                  </div>
                  <p className="text-xs text-slate-500">
                    Dựa trên {reviews.length} đánh giá thực tế
                  </p>
                </div>

                <div className="flex-1 border-t sm:border-t-0 sm:border-l border-slate-200 pt-4 sm:pt-0 sm:pl-6 text-xs text-slate-600 space-y-1">
                  <p className="font-semibold text-slate-800">Cam kết đánh giá minh bạch</p>
                  <p>Mỗi độc giả đã mua hoặc đọc sách đều có thể để lại nhận xét công tâm nhằm giúp cộng đồng chọn được sách hay.</p>
                </div>
              </div>

              {/* Form gửi đánh giá */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xs">
                <h4 className="font-extrabold text-sm text-slate-900">
                  ✍️ Viết nhận xét & Đánh giá của bạn
                </h4>

                {reviewSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl">
                    ✓ {reviewSuccess}
                  </div>
                )}
                {reviewError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-xl">
                    ⚠️ {reviewError}
                  </div>
                )}

                {user ? (
                  <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-500">
                      <span>Đánh giá với tài khoản:</span>
                      <strong className="text-blue-600 font-bold">{user.fullName}</strong>
                      <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-semibold">{user.role || 'Khách hàng'}</span>
                    </div>
                    {/* Chọn số sao */}
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">
                        Bạn chấm tác phẩm này mấy sao?
                      </label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRatingInput(star)}
                            className="text-2xl transition-transform hover:scale-110 focus:outline-none"
                            title={`${star} sao`}
                          >
                            {star <= ratingInput ? '⭐' : '☆'}
                          </button>
                        ))}
                        <span className="ml-2 font-bold text-amber-600">
                          {ratingInput === 5 ? 'Tuyệt vời (5/5)' :
                           ratingInput === 4 ? 'Rất hay (4/5)' :
                           ratingInput === 3 ? 'Bình thường (3/5)' :
                           ratingInput === 2 ? 'Tạm được (2/5)' : 'Chưa hài lòng (1/5)'}
                        </span>
                      </div>
                    </div>

                    {/* Nội dung bình luận */}
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">
                        Chia sẻ cảm nhận chi tiết của bạn về cuốn sách:
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        placeholder="Nội dung sách bổ ích như thế nào? Điểm bạn thích nhất là gì?..."
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-md shadow-blue-500/20 disabled:opacity-50"
                      >
                        {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-4 bg-slate-50 rounded-xl text-center space-y-2">
                    <p className="text-xs text-slate-600">Bạn cần đăng nhập để gửi đánh giá và chia sẻ bình luận cho cuốn sách này.</p>
                    <Link
                      to="/login"
                      className="inline-block px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-xs hover:bg-blue-700 transition-all"
                    >
                      Đăng nhập ngay
                    </Link>
                  </div>
                )}
              </div>

              {/* Danh sách các đánh giá đã có */}
              <div className="space-y-4">
                <h4 className="font-extrabold text-sm text-slate-900">
                  Tất cả nhận xét ({reviews.length})
                </h4>

                {reviewsLoading ? (
                  <div className="py-8 flex justify-center">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="py-10 text-center bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-xs text-slate-500">
                      Chưa có đánh giá nào cho cuốn sách này. Hãy là người đầu tiên chia sẻ cảm nhận của bạn!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => (
                      <div
                        key={rev._id}
                        className="p-4 bg-white rounded-2xl border border-slate-100 shadow-2xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-extrabold flex items-center justify-center text-xs">
                              {rev.userId?.fullName?.charAt(0) || 'K'}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">
                                {rev.userId?.fullName || 'Khách hàng ẩn danh'}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                              </p>
                            </div>
                          </div>

                          {/* Sao */}
                          <div className="text-amber-500 text-xs">
                            {'★'.repeat(rev.rating)}
                            <span className="text-slate-300">{'★'.repeat(5 - rev.rating)}</span>
                          </div>
                        </div>

                        {rev.comment && (
                          <p className="text-xs text-slate-700 leading-relaxed pl-10">
                            {rev.comment}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>
      </div>

      {/* Sách tương tự cùng thể loại */}
      {seriesBooks.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">Các tập trong bộ {book.seriesTitle}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {seriesBooks.map((item) => <BookCard key={item._id} book={item} />)}
          </div>
        </section>
      )}

      {relatedBooks.length > 0 && (
        <section className="space-y-4 pt-6">
          <h2 className="text-xl font-extrabold text-slate-900">
            Sách cùng thể loại: <span className="text-blue-600">{book.category}</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedBooks.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
