import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { bookService } from '../services/bookService.js';
import { orderService } from '../services/orderService.js';
import { api } from '../services/api.js';

// ─── Tiện ích định dạng ───────────────────────────────────────────────────────
const vnd = (n) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n ?? 0);

const pct = (n) => {
  if (n === 0) return null;
  const color = n > 0 ? 'text-emerald-600' : 'text-rose-500';
  const arrow = n > 0 ? '▲' : '▼';
  return (
    <span className={`text-[11px] font-bold ${color}`}>
      {arrow} {Math.abs(n)}%
    </span>
  );
};

// ─── Badge trạng thái đơn hàng ───────────────────────────────────────────────
const STATUS_META = {
  Pending:    { label: 'Chờ duyệt',  bg: 'bg-amber-100 text-amber-800' },
  Processing: { label: 'Đang giao',  bg: 'bg-blue-100 text-blue-800' },
  Delivered:  { label: 'Hoàn tất',   bg: 'bg-emerald-100 text-emerald-800' },
  Cancelled:  { label: 'Đã hủy',     bg: 'bg-rose-100 text-rose-800' },
};

function StatusBadge({ status }) {
  const m = STATUS_META[status] ?? { label: status, bg: 'bg-slate-100 text-slate-700' };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${m.bg}`}>
      {m.label}
    </span>
  );
}

// ─── Loading Spinner ──────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div className="py-16 flex justify-center">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB THỐNG KÊ
// ═══════════════════════════════════════════════════════════════════════════════
function StatsTab() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/api/stats/overview');
        setStats(res.data ?? res);
      } catch (e) {
        setError(e.message || 'Không thể tải dữ liệu thống kê');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Spinner />;
  if (error)
    return (
      <div className="py-10 text-center text-rose-600 font-semibold">
        ⚠️ {error}
      </div>
    );

  const { revenue, orders, totalBooks, totalUsers, topSellingBooks, lowStockBooks, revenueByMonth } =
    stats;

  // Giá trị max để tính % chiều dài bar chart
  const maxRevenue = Math.max(...revenueByMonth.map((m) => m.revenue), 1);

  return (
    <div className="space-y-8">

      {/* ── 4 Summary Cards ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Doanh thu tháng này */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Doanh thu tháng này</p>
          <p className="text-xl font-extrabold text-slate-900 truncate">{vnd(revenue.thisMonth)}</p>
          <div className="flex items-center gap-1.5">
            {pct(revenue.changePercent)}
            <span className="text-[11px] text-slate-400">so với tháng trước</span>
          </div>
          <div className="pt-1 text-[11px] text-slate-400">
            Tháng trước: <span className="font-semibold text-slate-600">{vnd(revenue.lastMonth)}</span>
          </div>
        </div>

        {/* Tổng đơn hàng */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Tổng đơn hàng</p>
          <p className="text-xl font-extrabold text-slate-900">{orders.total}</p>
          <div className="flex flex-wrap gap-1 pt-1">
            {Object.entries(orders.byStatus).map(([s, c]) => (
              <span
                key={s}
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${STATUS_META[s]?.bg ?? 'bg-slate-100 text-slate-600'}`}
              >
                {c} {STATUS_META[s]?.label ?? s}
              </span>
            ))}
          </div>
        </div>

        {/* Tổng đầu sách */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Đầu sách trong kho</p>
          <p className="text-xl font-extrabold text-slate-900">{totalBooks}</p>
          <p className="text-[11px] text-slate-400">
            Sắp hết hàng:{' '}
            <span className={`font-bold ${lowStockBooks.length > 0 ? 'text-rose-500' : 'text-emerald-600'}`}>
              {lowStockBooks.length} đầu sách
            </span>
          </p>
        </div>

        {/* Khách hàng */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Khách hàng</p>
          <p className="text-xl font-extrabold text-slate-900">{totalUsers}</p>
          <p className="text-[11px] text-slate-400">Tài khoản đã đăng ký</p>
        </div>
      </div>

      {/* ── Doanh thu 6 tháng (Bar Chart CSS) ──────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-800 mb-5">📈 Doanh thu 6 tháng gần nhất (đơn Hoàn tất)</h3>
        <div className="space-y-3">
          {revenueByMonth.map((m) => {
            const barWidth = maxRevenue > 0 ? Math.round((m.revenue / maxRevenue) * 100) : 0;
            return (
              <div key={`${m.year}-${m.month}`} className="flex items-center gap-3 text-xs">
                <span className="w-14 shrink-0 text-right font-semibold text-slate-500">{m.label}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      barWidth === 0 ? '' : 'bg-gradient-to-r from-blue-500 to-indigo-500'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                <span className="w-28 shrink-0 font-bold text-slate-700 text-right">
                  {m.revenue === 0 ? (
                    <span className="text-slate-400 font-normal">Chưa có</span>
                  ) : (
                    vnd(m.revenue)
                  )}
                </span>
                {m.orders > 0 && (
                  <span className="hidden sm:inline text-[11px] text-slate-400 w-16 shrink-0">
                    {m.orders} đơn
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Đơn hàng theo trạng thái (Visual cards) ─────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-800 mb-4">📦 Phân bổ đơn hàng theo trạng thái</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { key: 'Pending',    icon: '🕐', label: 'Chờ duyệt',  barColor: 'bg-amber-400' },
            { key: 'Processing', icon: '🚚', label: 'Đang giao',  barColor: 'bg-blue-500' },
            { key: 'Delivered',  icon: '✅', label: 'Hoàn tất',   barColor: 'bg-emerald-500' },
            { key: 'Cancelled',  icon: '❌', label: 'Đã hủy',     barColor: 'bg-rose-500' },
          ].map(({ key, icon, label, barColor }) => {
            const count = orders.byStatus[key] ?? 0;
            const widthPct = orders.total > 0 ? Math.round((count / orders.total) * 100) : 0;
            return (
              <div key={key} className="p-4 bg-slate-50 rounded-xl space-y-2">
                <div className="text-2xl">{icon}</div>
                <p className="text-xs text-slate-500 font-semibold">{label}</p>
                <p className="text-2xl font-extrabold text-slate-900">{count}</p>
                <div className="w-full bg-slate-200 rounded-full h-1.5">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">{widthPct}% tổng đơn</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Grid: Top sách bán chạy + Sách sắp hết hàng ─────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Top 5 Sách Bán Chạy */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-800 mb-4">🏆 Top 5 Sách Bán Chạy Nhất</h3>
          {topSellingBooks.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">Chưa có dữ liệu doanh số</p>
          ) : (
            <div className="space-y-3">
              {topSellingBooks.map((b, idx) => (
                <div
                  key={b._id}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  {/* Hạng */}
                  <span
                    className={`w-7 h-7 shrink-0 flex items-center justify-center rounded-full text-xs font-extrabold ${
                      idx === 0
                        ? 'bg-amber-100 text-amber-700'
                        : idx === 1
                        ? 'bg-slate-200 text-slate-700'
                        : idx === 2
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </span>

                  {/* Ảnh bìa */}
                  <div className="w-10 h-14 rounded-md overflow-hidden bg-slate-100 shadow-2xs shrink-0 flex items-center justify-center">
                    <img
                      src={b.imageUrl || 'https://placehold.co/300x400?text=Book'}
                      alt={b.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Thông tin */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{b.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">{b.author}</p>
                    <p className="text-[11px] text-blue-600 font-semibold mt-0.5">{vnd(b.price)}</p>
                  </div>

                  {/* Đã bán */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-slate-900">{b.soldCount ?? 0}</p>
                    <p className="text-[10px] text-slate-400">đã bán</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sách Sắp Hết Hàng */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-800 mb-4">
            ⚠️ Sách Sắp Hết Hàng
            {lowStockBooks.length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full text-[10px] font-bold">
                {lowStockBooks.length} đầu sách
              </span>
            )}
          </h3>
          {lowStockBooks.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <span className="text-3xl">✅</span>
              <p className="text-xs text-emerald-600 font-semibold">Tồn kho ổn định — tất cả sách còn hơn 10 cuốn</p>
            </div>
          ) : (
            <div className="space-y-2">
              {lowStockBooks.map((b) => (
                <div
                  key={b._id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${
                    b.stock <= 2 ? 'bg-rose-50 border border-rose-200' : 'bg-amber-50 border border-amber-100'
                  }`}
                >
                  <div className="w-9 h-12 rounded-md overflow-hidden bg-slate-100 shadow-2xs shrink-0 flex items-center justify-center">
                    <img
                      src={b.imageUrl || 'https://placehold.co/300x400?text=Book'}
                      alt={b.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{b.title}</p>
                    <p className="text-[11px] text-slate-500">{b.category} · {b.author}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-sm font-extrabold ${
                        b.stock <= 2 ? 'text-rose-600' : 'text-amber-600'
                      }`}
                    >
                      {b.stock}
                    </span>
                    <p className="text-[10px] text-slate-400">cuốn</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// COMPONENT CHÍNH
// ═══════════════════════════════════════════════════════════════════════════════
export default function AdminDashboard() {
  const { activeTab } = useOutletContext(); // 'stats' | 'books' | 'orders'

  // State Quản lý Sách
  const [books, setBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [bookForm, setBookForm] = useState({
    title: '', author: '', category: 'Lập trình',
    price: '', stock: '', description: '', imageUrl: '', isFeatured: false,
    seriesTitle: '', volumeNumber: '', isbn: '', publisher: '', pages: '', publishedYear: '',
    language: 'Tiếng Việt', coverType: '', dimensions: '', previewImages: [],
  });

  // State Quản lý Đơn hàng
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orderFilterStatus, setOrderFilterStatus] = useState('');

  // Toast
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const showToast = useCallback((msg, isErr = false) => {
    if (isErr) {
      setError(msg); setTimeout(() => setError(null), 3000);
    } else {
      setMessage(msg); setTimeout(() => setMessage(null), 3000);
    }
  }, []);

  const fetchBooks = useCallback(async () => {
    setBooksLoading(true);
    try {
      const res = await bookService.getBooks({ limit: 50 });
      setBooks(res.items || []);
    } catch (err) {
      showToast(err.message || 'Không thể tải danh sách sách', true);
    } finally { setBooksLoading(false); }
  }, [showToast]);

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const data = await orderService.getAllOrders({ status: orderFilterStatus, limit: 50 });
      setOrders(data || []);
    } catch (err) {
      showToast(err.message || 'Không thể tải danh sách đơn hàng', true);
    } finally { setOrdersLoading(false); }
  }, [orderFilterStatus, showToast]);

  useEffect(() => {
    if (activeTab === 'books') fetchBooks();
    else if (activeTab === 'orders') fetchOrders();
  }, [activeTab, fetchBooks, fetchOrders]);

  // ── Hành động Sách ──────────────────────────────────────────────────────────
  const handleOpenAddModal = () => {
    setEditingBook(null);
    setBookForm({ title: '', author: '', category: 'Lập trình', price: '', stock: '', description: '', imageUrl: '', isFeatured: false, seriesTitle: '', volumeNumber: '', isbn: '', publisher: '', pages: '', publishedYear: '', language: 'Tiếng Việt', coverType: '', dimensions: '', previewImages: [] });
    setBookModalOpen(true);
  };

  const handleOpenEditModal = async (book) => {
    let completeBook = book;
    try {
      completeBook = await bookService.getBookById(book._id);
    } catch (err) {
      showToast(err.message || 'Không thể tải thông tin sách để chỉnh sửa', true);
      return;
    }
    setEditingBook(completeBook);
    setBookForm({
      title: completeBook.title, author: completeBook.author, category: completeBook.category,
      price: completeBook.price, stock: completeBook.stock, description: completeBook.description || '',
      imageUrl: completeBook.imageUrl || '', isFeatured: Boolean(completeBook.isFeatured),
      seriesTitle: completeBook.seriesTitle || '', volumeNumber: completeBook.volumeNumber || '',
      isbn: completeBook.isbn || '', publisher: completeBook.publisher || '', pages: completeBook.pages || '',
      publishedYear: completeBook.publishedYear || '', language: completeBook.language || 'Tiếng Việt',
      coverType: completeBook.coverType || '', dimensions: completeBook.dimensions || '',
      previewImages: completeBook.previewImages || [],
    });
    setBookModalOpen(true);
  };

  const handleImageFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Vui lòng chọn file hình ảnh hợp lệ (.jpg, .png, .webp)', true);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('Kích thước ảnh không được vượt quá 5MB', true);
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      setBookForm((prev) => ({
        ...prev,
        imageUrl: loadEvent.target.result,
      }));
      showToast('Đã tải ảnh lên từ máy tính thành công!');
    };
    reader.readAsDataURL(file);
  };

  const handlePreviewFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    if (bookForm.previewImages.length + files.length > 2) {
      showToast('Mỗi cuốn sách chỉ được có tối đa 2 trang xem thử', true);
      return;
    }
    const invalidFile = files.find((file) => !file.type.startsWith('image/') || file.size > 1.5 * 1024 * 1024);
    if (invalidFile) {
      showToast('Ảnh xem thử phải là hình ảnh và không vượt quá 1.5MB mỗi ảnh', true);
      return;
    }
    try {
      const previews = await Promise.all(files.map((file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Không thể đọc ảnh xem thử'));
        reader.readAsDataURL(file);
      })));
      setBookForm((prev) => ({ ...prev, previewImages: [...prev.previewImages, ...previews] }));
      showToast('Đã thêm ảnh trang xem thử');
    } catch (err) {
      showToast(err.message || 'Không thể tải ảnh xem thử', true);
    }
  };

  const handleSaveBook = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...bookForm, price: Number(bookForm.price), stock: Number(bookForm.stock) };
      if (new Blob([JSON.stringify(payload)]).size > 7.5 * 1024 * 1024) {
        showToast('Tổng dung lượng ảnh vượt quá giới hạn. Hãy giảm kích thước ảnh bìa hoặc ảnh xem thử.', true);
        return;
      }
      if (editingBook) {
        await bookService.updateBook(editingBook._id, payload);
        showToast('Cập nhật sách thành công!');
      } else {
        await bookService.createBook(payload);
        showToast('Thêm sách mới thành công!');
      }
      setBookModalOpen(false);
      fetchBooks();
    } catch (err) {
      showToast(err.message || 'Không thể lưu sách', true);
    }
  };

  const handleDeleteBook = async (id, title) => {
    if (!window.confirm(`Bạn có chắc muốn xóa cuốn sách "${title}" không?`)) return;
    try {
      await bookService.deleteBook(id);
      showToast('Đã xóa sách thành công!');
      setBooks((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      showToast(err.message || 'Không thể xóa sách', true);
    }
  };

  // ── Hành động Đơn hàng ──────────────────────────────────────────────────────
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await orderService.updateStatus(orderId, newStatus);
      showToast(`Đã chuyển trạng thái sang: ${STATUS_META[newStatus]?.label ?? newStatus}`);
      fetchOrders();
    } catch (err) {
      showToast(err.message || 'Không thể chuyển trạng thái đơn', true);
    }
  };

  return (
    <div className="space-y-6 pb-8">

      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <span>👑</span> Bảng Điều Khiển Quản Trị
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi doanh thu · Quản lý kho sách · Kiểm soát đơn đặt hàng
          </p>
        </div>

      </div>

      {/* Toast */}
      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl">
          ✓ {message}
        </div>
      )}
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl">
          ⚠️ {error}
        </div>
      )}

      {/* ═══ TAB: THỐNG KÊ ═══════════════════════════════════════════════════ */}
      {activeTab === 'stats' && <StatsTab />}

      {/* ═══ TAB: QUẢN LÝ SÁCH ══════════════════════════════════════════════ */}
      {activeTab === 'books' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Danh mục kho sách</h2>
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 flex items-center gap-1.5 transition-all"
            >
              + Thêm sách mới
            </button>
          </div>

          {booksLoading ? (
            <Spinner />
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Bìa</th>
                    <th className="py-3 px-4">Tên đầu sách</th>
                    <th className="py-3 px-4">Tác giả</th>
                    <th className="py-3 px-4">Thể loại</th>
                    <th className="py-3 px-4">Đơn giá</th>
                    <th className="py-3 px-4">Tồn kho</th>
                    <th className="py-3 px-4 text-center">Nổi bật</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {books.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-4">
                        <div className="w-10 h-14 rounded-md overflow-hidden bg-slate-100 shadow-2xs shrink-0 flex items-center justify-center">
                          <img
                            src={b.imageUrl || 'https://placehold.co/300x400?text=Book'}
                            alt={b.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="py-2.5 px-4 font-bold text-slate-800 max-w-[180px] truncate" title={b.title}>
                        {b.title}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{b.author}</td>
                      <td className="py-2.5 px-4">
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-600 font-semibold rounded-md">{b.category}</span>
                      </td>
                      <td className="py-2.5 px-4 font-bold text-blue-600 whitespace-nowrap">{vnd(b.price)}</td>
                      <td className="py-2.5 px-4">
                        <span className={`font-semibold ${b.stock <= 5 ? 'text-rose-600 font-bold' : 'text-slate-700'}`}>
                          {b.stock} cuốn
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        {b.isFeatured ? <span className="text-amber-500">⭐</span> : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="py-2.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEditModal(b)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 font-semibold rounded-lg transition-colors"
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDeleteBook(b._id, b.title)}
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold rounded-lg transition-colors"
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ═══ TAB: QUẢN LÝ ĐƠN HÀNG ══════════════════════════════════════════ */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900">Danh sách toàn bộ đơn đặt hàng</h2>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Lọc:</span>
              <select
                value={orderFilterStatus}
                onChange={(e) => setOrderFilterStatus(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-none"
              >
                <option value="">Tất cả trạng thái</option>
                <option value="Pending">Chờ duyệt</option>
                <option value="Processing">Đang giao</option>
                <option value="Delivered">Hoàn tất</option>
                <option value="Cancelled">Đã hủy</option>
              </select>
            </div>
          </div>

          {ordersLoading ? (
            <Spinner />
          ) : orders.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-slate-200">
              <p className="text-sm font-bold text-slate-700">Chưa có đơn hàng nào khớp bộ lọc</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => {
                const isFinal = ord.status === 'Delivered' || ord.status === 'Cancelled';
                return (
                  <div key={ord._id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs">
                      <div className="space-x-2">
                        {ord.orderCode && (
                          <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                            {ord.orderCode}
                          </span>
                        )}
                        <span className="text-slate-500">{new Date(ord.createdAt).toLocaleString('vi-VN')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-500">Trạng thái:</span>
                        {isFinal ? (
                          <StatusBadge status={ord.status} />
                        ) : (
                          <select
                            value={ord.status}
                            onChange={(e) => handleUpdateOrderStatus(ord._id, e.target.value)}
                            className="bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold rounded-lg px-2.5 py-1 focus:outline-none cursor-pointer"
                          >
                            <option value="Pending">Chờ duyệt</option>
                            <option value="Processing">Đang giao</option>
                            <option value="Delivered">Giao xong</option>
                            <option value="Cancelled">Hủy đơn & hoàn kho</option>
                          </select>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <p className="font-bold text-slate-600 uppercase tracking-wide text-[11px]">Sách đã đặt:</p>
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between py-0.5">
                            <span className="truncate text-slate-700">{it.title || 'Sách'} (x{it.quantity})</span>
                            <span className="font-semibold ml-2 text-slate-800">{vnd(it.price * it.quantity)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-1 md:border-l md:pl-4 border-slate-100">
                        <p className="font-bold text-slate-600 uppercase tracking-wide text-[11px]">Khách nhận hàng:</p>
                        <p>👤 {ord.shippingAddress?.fullName} ({ord.shippingAddress?.phone})</p>
                        <p className="line-clamp-2 text-slate-600">📍 {ord.shippingAddress?.address}</p>
                        <p>💳 <strong>{ord.paymentMethod}</strong>
                          {ord.paymentStatus && (
                            <span className={`ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              ord.paymentStatus === 'Paid'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}>
                              {ord.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex justify-end items-baseline gap-2">
                      <span className="text-xs text-slate-500">Tổng giá trị đơn:</span>
                      <span className="text-base font-extrabold text-blue-600">{vnd(ord.totalAmount)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal Thêm / Sửa Sách */}
      {bookModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">
                {editingBook ? 'Cập nhật thông tin sách' : 'Thêm sách mới vào kho'}
              </h3>
              <button onClick={() => setBookModalOpen(false)} className="text-slate-400 hover:text-slate-700 text-xl font-bold leading-none">✕</button>
            </div>

            <form onSubmit={handleSaveBook} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tên đầu sách *</label>
                <input type="text" required value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tác giả *</label>
                  <input type="text" required value={bookForm.author}
                    onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Thể loại *</label>
                  <input type="text" required value={bookForm.category}
                    onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                    placeholder="Nhập thể loại; thể loại mới sẽ được lưu vào danh mục"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tên bộ sách</label>
                  <input type="text" value={bookForm.seriesTitle}
                    onChange={(e) => setBookForm({ ...bookForm, seriesTitle: e.target.value })}
                    placeholder="Ví dụ: Harry Potter"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Số tập</label>
                  <input type="number" min="1" step="1" value={bookForm.volumeNumber}
                    onChange={(e) => setBookForm({ ...bookForm, volumeNumber: e.target.value })}
                    placeholder="Để trống nếu sách lẻ"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nhà xuất bản</label>
                  <input type="text" value={bookForm.publisher}
                    onChange={(e) => setBookForm({ ...bookForm, publisher: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ISBN</label>
                  <input type="text" value={bookForm.isbn}
                    onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Số trang</label>
                  <input type="number" min="1" step="1" value={bookForm.pages}
                    onChange={(e) => setBookForm({ ...bookForm, pages: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Năm xuất bản</label>
                  <input type="number" min="0" step="1" value={bookForm.publishedYear}
                    onChange={(e) => setBookForm({ ...bookForm, publishedYear: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ngôn ngữ</label>
                  <input type="text" value={bookForm.language}
                    onChange={(e) => setBookForm({ ...bookForm, language: e.target.value })}
                    placeholder="Ví dụ: Tiếng Việt"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hình thức bìa</label>
                  <input type="text" value={bookForm.coverType}
                    onChange={(e) => setBookForm({ ...bookForm, coverType: e.target.value })}
                    placeholder="Ví dụ: Bìa mềm"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kích thước</label>
                  <input type="text" value={bookForm.dimensions}
                    onChange={(e) => setBookForm({ ...bookForm, dimensions: e.target.value })}
                    placeholder="Ví dụ: 14 x 20.5 cm"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                Thông số có thể khác nhau theo từng lần tái bản. Hãy nhập theo đúng ấn bản cửa hàng đang bán; mục chưa rõ có thể để trống.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Giá bán (VNĐ) *</label>
                  <input type="number" min="0" required value={bookForm.price}
                    onChange={(e) => setBookForm({ ...bookForm, price: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tồn kho *</label>
                  <input type="number" min="0" required value={bookForm.stock}
                    onChange={(e) => setBookForm({ ...bookForm, stock: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-semibold text-slate-700">Hình ảnh bìa sách</label>
                  <label className="cursor-pointer text-[11px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 transition-colors flex items-center gap-1 active:scale-95">
                    📁 Chọn ảnh từ máy tính
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageFileUpload} />
                  </label>
                </div>

                <div className="flex gap-3 items-start">
                  <div className="w-16 h-22 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shrink-0 flex items-center justify-center relative group shadow-2xs">
                    {bookForm.imageUrl ? (
                      <>
                        <img src={bookForm.imageUrl} alt="Bìa" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setBookForm({ ...bookForm, imageUrl: '' })}
                          className="absolute inset-0 bg-slate-900/60 text-white text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                          title="Xóa ảnh"
                        >
                          ✕ Đổi
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] text-slate-400 text-center px-1">Chưa có ảnh</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <input
                      type="text"
                      placeholder="Đường dẫn: /images/books/ten-file.jpg hoặc https://..."
                      value={bookForm.imageUrl}
                      onChange={(e) => setBookForm({ ...bookForm, imageUrl: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-xs font-mono"
                    />
                    <p className="text-[11px] text-slate-500 leading-tight">
                      💡 Bạn có thể bấm <strong>"Chọn ảnh từ máy tính"</strong> tải lên trực tiếp, hoặc chép file vào thư mục <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px] text-blue-700 font-mono">client/public/images/books/</code> rồi điền <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px] text-blue-700 font-mono">/images/books/tên-ảnh.jpg</code>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700">Trang đọc thử ({bookForm.previewImages.length}/2)</label>
                    <p className="mt-0.5 text-[11px] text-slate-500">Tải ảnh chụp hoặc scan tối đa 2 trang, mỗi ảnh không quá 1.5MB.</p>
                  </div>
                  {bookForm.previewImages.length < 2 && (
                    <label className="cursor-pointer rounded-lg border border-indigo-200 bg-white px-3 py-2 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50">
                      + Chọn trang mẫu
                      <input type="file" accept="image/*" multiple className="hidden" onChange={handlePreviewFileUpload} />
                    </label>
                  )}
                </div>
                {bookForm.previewImages.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {bookForm.previewImages.map((image, index) => (
                      <div key={`${index}-${image.slice(-20)}`} className="group relative h-28 w-20 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                        <img src={image} alt={`Trang xem thử ${index + 1}`} className="h-full w-full object-cover" />
                        <span className="absolute bottom-0 inset-x-0 bg-slate-900/70 py-1 text-center text-[10px] font-bold text-white">Trang {index + 1}</span>
                        <button
                          type="button"
                          onClick={() => setBookForm((prev) => ({ ...prev, previewImages: prev.previewImages.filter((_, imageIndex) => imageIndex !== index) }))}
                          className="absolute right-1 top-1 rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white opacity-90 hover:opacity-100"
                          title="Xóa trang xem thử"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mô tả nội dung</label>
                <textarea rows={3} value={bookForm.description}
                  onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input type="checkbox" id="isFeatured" checked={bookForm.isFeatured}
                  onChange={(e) => setBookForm({ ...bookForm, isFeatured: e.target.checked })}
                  className="rounded text-blue-600" />
                <label htmlFor="isFeatured" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Đánh dấu Nổi bật (hiển thị trang chủ)
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button type="button" onClick={() => setBookModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs">
                  Hủy bỏ
                </button>
                <button type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/20">
                  Lưu thông tin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
