import React, { useState, useEffect } from 'react';
import { todoService } from '../services/todoService.js';
import TodoItem from '../components/TodoItem.jsx';

export default function TodoList() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState('ALL'); // ALL | Pending | In-progress | Done
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal Thêm đầu việc
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    title: '',
    bookTitle: '',
    dueDate: '',
    priority: 'Medium',
  });
  const [adding, setAdding] = useState(false);

  // Modal AI Tạo Lộ Trình Đọc Sách
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiBookTitle, setAiBookTitle] = useState('Atomic Habits');
  const [aiDays, setAiDays] = useState(7);
  const [generatingAi, setGeneratingAi] = useState(false);

  // Tải danh sách công việc
  const loadTodos = async () => {
    try {
      const data = await todoService.getTodos();
      setTodos(data || []);
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách công việc');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTodos();
  }, []);

  // Xử lý Checkbox Toggle (Pending/In-progress <-> Done)
  const handleToggleStatus = async (id, nextStatus) => {
    try {
      const updated = await todoService.updateTodo(id, { status: nextStatus });
      setTodos((prev) => prev.map((t) => (t._id === id ? updated : t)));
    } catch (err) {
      setError(err.message || 'Không thể cập nhật trạng thái');
    }
  };

  // Cập nhật công việc (Tiêu đề, sách, hạn chót, ưu tiên)
  const handleUpdateTodo = async (id, data) => {
    try {
      const updated = await todoService.updateTodo(id, data);
      setTodos((prev) => prev.map((t) => (t._id === id ? updated : t)));
    } catch (err) {
      setError(err.message || 'Không thể cập nhật công việc');
    }
  };

  // Xóa công việc
  const handleDelete = async (id) => {
    try {
      await todoService.deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err.message || 'Không thể xóa công việc');
    }
  };

  // Xử lý gửi Form Thêm mới
  const handleCreateTodo = async (e) => {
    e.preventDefault();
    if (!addForm.title.trim() || adding) return;

    setAdding(true);
    setError(null);
    try {
      const dueDateIso = addForm.dueDate ? new Date(addForm.dueDate).toISOString() : null;
      const created = await todoService.createTodo(
        addForm.title.trim(),
        dueDateIso,
        addForm.bookTitle.trim(),
        addForm.priority
      );
      setTodos((prev) => [created, ...prev]);
      setAddModalOpen(false);
      setAddForm({
        title: '',
        bookTitle: '',
        dueDate: '',
        priority: 'Medium',
      });
    } catch (err) {
      setError(err.message || 'Không thể tạo đầu việc');
    } finally {
      setAdding(false);
    }
  };

  // Xử lý AI Tạo Lộ Trình Đọc Sách
  const handleGenerateAIRoadmap = async (e) => {
    e.preventDefault();
    if (!aiBookTitle.trim() || generatingAi) return;

    setGeneratingAi(true);
    setError(null);
    try {
      const newItems = await todoService.generateAIRoadmap(aiBookTitle.trim(), aiDays);
      setTodos((prev) => [...(Array.isArray(newItems) ? newItems : []), ...prev]);
      setAiModalOpen(false);
    } catch (err) {
      setError(err.message || 'Không thể sinh lộ trình AI');
    } finally {
      setGeneratingAi(false);
    }
  };

  // Thống kê tiến độ theo mẫu thiết kế
  const totalCount = todos.length;
  const doneCount = todos.filter((t) => t.status === 'Done').length;
  const pendingCount = todos.filter((t) => t.status === 'Pending').length;
  const inProgressCount = todos.filter((t) => t.status === 'In-progress').length;
  const activeCount = pendingCount + inProgressCount;
  const progressPercent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  // Lọc theo tab
  const filteredTodos = todos.filter((t) => {
    if (filter !== 'ALL' && t.status !== filter) return false;
    const query = searchText.trim().toLocaleLowerCase('vi');
    if (query && !`${t.title} ${t.bookTitle || ''}`.toLocaleLowerCase('vi').includes(query)) return false;
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-7 pb-20 pt-2">
      
      {/* 1. Header chuẩn theo ảnh mẫu */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight">
            Quản Lý Kế Hoạch & Mục Tiêu Đọc Sách
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
            Theo dõi tiến độ, hoàn thành mục tiêu tri thức và đồng bộ nhiệm vụ với trợ lý AI.
          </p>
        </div>

        {/* 2 Nút thao tác trên Header */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setAiModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-[#E8D8CE] bg-[#FCF5F0] px-3.5 py-2.5 text-xs font-bold text-[#91452E] shadow-sm transition-all hover:border-[#C98A6F] hover:bg-[#F8EAE0]"
          >
            <span className="text-sm">✨</span>
            <span>AI Tạo Lộ Trình Đọc Sách</span>
          </button>

          <button
            onClick={() => setAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#A95135] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#91452E]"
          >
            <span className="text-sm">⊕</span>
            <span>Thêm Đầu Việc</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* 2. Ba thẻ Thống kê trực quan (Statistics Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Card 1: Tiến độ hoàn thành */}
        <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-100 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Tiến độ hoàn thành</span>
            <span className="text-slate-400 font-medium">{doneCount}/{totalCount} việc</span>
          </div>

          <div className="my-2">
              <span className="text-3xl font-extrabold tracking-tight text-[#51483F]">
              {progressPercent}%
            </span>
          </div>

          {/* Thanh Progress bar bo tròn */}
          <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#9A4D32] to-[#C96E45] transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Card 2: Đang cần thực hiện */}
        <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-100 shadow-2xs flex flex-col justify-between">
          <span className="text-xs text-slate-500 font-medium">Đang cần thực hiện</span>
          <div className="my-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-[#A95135]">
              {activeCount}
            </span>
            <span className="text-xs text-slate-600 font-medium">mục tiêu chưa xong</span>
          </div>
          <span className="text-[11px] text-slate-400">{pendingCount} chưa bắt đầu · {inProgressCount} đang đọc</span>
        </div>

        {/* Card 3: Đã hoàn thành */}
        <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-100 shadow-2xs flex flex-col justify-between">
          <span className="text-xs text-slate-500 font-medium">Đã hoàn thành</span>
          <div className="my-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-600 tracking-tight">
              {doneCount}
            </span>
            <span className="text-xs text-slate-600 font-medium">nhiệm vụ ghi nhận</span>
          </div>
          <span className="text-[11px] text-emerald-600 font-bold">Thành tích bền bỉ</span>
        </div>
      </div>

      {/* 3. Thanh Tab lọc trạng thái */}
      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-[#F5F1ED] p-1 text-xs font-semibold">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              filter === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tất cả ({totalCount})
          </button>
          <button
            onClick={() => setFilter('Pending')}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              filter === 'Pending'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Chưa bắt đầu ({pendingCount})
          </button>
          <button
            onClick={() => setFilter('In-progress')}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              filter === 'In-progress'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Đang thực hiện ({inProgressCount})
          </button>
          <button
            onClick={() => setFilter('Done')}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              filter === 'Done'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Đã xong ({doneCount})
          </button>
        </div>
        <input
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Tìm công việc hoặc tên sách..."
          aria-label="Tìm công việc hoặc tên sách"
          className="w-full rounded-xl border border-[#E8D8CE] bg-white px-3.5 py-2 text-xs outline-none transition placeholder:text-slate-400 focus:border-[#B85B39] focus:ring-2 focus:ring-[#B85B39]/15 sm:max-w-xs"
        />
      </div>

      {/* 4. Danh sách các đầu việc (Tasks List) */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#B85B39] border-t-transparent"></div>
        </div>
      ) : filteredTodos.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-slate-200/80 p-8 space-y-3">
          <span className="text-3xl">📖</span>
          <h3 className="font-bold text-slate-800 text-sm">{searchText ? 'Không tìm thấy công việc phù hợp' : 'Chưa có mục tiêu nào trong danh mục này'}</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchText ? 'Thử từ khóa khác hoặc xóa nội dung tìm kiếm.' : 'Bấm "Thêm Đầu Việc" hoặc dùng tính năng "AI Tạo Lộ Trình" để bắt đầu kế hoạch đọc sách nhé!'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTodos.map((todo) => (
            <TodoItem
              key={todo._id}
              todo={todo}
              onToggleStatus={handleToggleStatus}
              onUpdateTodo={handleUpdateTodo}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* ================= MODAL: THÊM ĐẦU VIỆC ================= */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-1.5">
                <span>➕</span> Thêm Đầu Việc Mới
              </h3>
              <button
                onClick={() => setAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-base"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTodo} className="space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tên mục tiêu / đầu việc *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Đọc Chương 1-3: 'Hiệu ứng lãi kép của thói quen'"
                  value={addForm.title}
                  onChange={(e) => setAddForm({ ...addForm, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 transition-colors focus:border-[#B85B39] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B85B39]/15"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Cuốn sách liên quan (tùy chọn)</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Atomic Habits, Clean Code..."
                  value={addForm.bookTitle}
                  onChange={(e) => setAddForm({ ...addForm, bookTitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hạn hoàn thành</label>
                  <input
                    type="date"
                    value={addForm.dueDate}
                    onChange={(e) => setAddForm({ ...addForm, dueDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs transition-colors focus:border-[#B85B39] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B85B39]/15"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mức độ ưu tiên</label>
                  <select
                    value={addForm.priority}
                    onChange={(e) => setAddForm({ ...addForm, priority: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold transition-colors focus:border-[#B85B39] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B85B39]/15"
                  >
                    <option value="High">Ưu tiên cao</option>
                    <option value="Medium">Trung bình</option>
                    <option value="Low">Nhẹ nhàng</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={!addForm.title.trim() || adding}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs disabled:opacity-50"
                >
                  {adding ? 'Đang thêm...' : 'Lưu đầu việc'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: AI TẠO LỘ TRÌNH ĐỌC SÁCH ================= */}
      {aiModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="max-w-md w-full space-y-4 rounded-3xl border border-[#E8D8CE] bg-white p-6 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCF5F0] text-base text-[#A95135]">
                  ✨
                </div>
                <h3 className="font-extrabold text-base text-slate-900">
                  AI Tạo Lộ Trình Đọc Sách
                </h3>
              </div>
              <button
                onClick={() => setAiModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-base"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Trợ lý AI sẽ tự động phân rã các chương sách thành 3-4 chặng mục tiêu, tự tính toán ngày hạn chót và mức độ ưu tiên tối ưu nhất.
            </p>

            <form onSubmit={handleGenerateAIRoadmap} className="space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tên cuốn sách cần lập kế hoạch *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Atomic Habits, Nhà Giả Kim, Clean Code..."
                  value={aiBookTitle}
                  onChange={(e) => setAiBookTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 transition-colors focus:border-[#B85B39] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B85B39]/15"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dự kiến hoàn thành trong bao nhiêu ngày?</label>
                <div className="grid grid-cols-3 gap-2">
                  {[7, 14, 30].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setAiDays(d)}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                        aiDays === d
                          ? 'border-[#A95135] bg-[#A95135] text-white shadow-sm'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {d} ngày
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAiModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={!aiBookTitle.trim() || generatingAi}
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#9A4D32] to-[#C96E45] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#9A4D32]/20 transition hover:from-[#87422C] hover:to-[#B85B39] disabled:opacity-50"
                >
                  {generatingAi ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>AI đang phân rã mục tiêu...</span>
                    </>
                  ) : (
                    <span>Tạo lộ trình ngay</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
