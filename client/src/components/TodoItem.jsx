import React, { useState } from 'react';

export default function TodoItem({ todo, onToggleStatus, onUpdateTodo, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editBookTitle, setEditBookTitle] = useState(todo.bookTitle || '');
  const [editPriority, setEditPriority] = useState(todo.priority || 'Medium');
  const [editStatus, setEditStatus] = useState(todo.status || 'Pending');
  const [editDueDate, setEditDueDate] = useState(() => {
    if (!todo.dueDate) return '';
    const d = new Date(todo.dueDate);
    return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
  });

  const isDone = todo.status === 'Done';

  // Cấu hình nhãn và màu sắc Mức độ ưu tiên chuẩn theo thiết kế
  const priorityConfig = {
    High: {
      label: 'Ưu tiên cao',
      badgeClass: 'bg-rose-50 text-rose-600 border border-rose-200/80',
    },
    Medium: {
      label: 'Trung bình',
      badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    },
    Low: {
      label: 'Nhẹ nhàng',
      badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    },
  };

  const currentPriority = priorityConfig[todo.priority] || priorityConfig.Medium;

  // Format ngày dạng YYYY-MM-DD
  let formattedDate = null;
  if (todo.dueDate) {
    const d = new Date(todo.dueDate);
    if (!isNaN(d.getTime())) {
      formattedDate = new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(d);
    }
  }
  const dueDate = todo.dueDate ? new Date(todo.dueDate) : null;
  const isOverdue = dueDate && !isDone && dueDate < new Date(new Date().setHours(0, 0, 0, 0));

  const handleSave = (e) => {
    e.preventDefault();
    if (editTitle.trim()) {
      onUpdateTodo(todo._id, {
        title: editTitle.trim(),
        bookTitle: editBookTitle.trim(),
        priority: editPriority,
        status: editStatus,
        dueDate: editDueDate ? new Date(editDueDate).toISOString() : null,
      });
    }
    setIsEditing(false);
  };

  return (
    <div
      className={`group bg-white rounded-2xl border px-5 py-4 transition-all duration-200 flex items-center justify-between gap-4 ${
        isDone
          ? 'border-slate-200/70 bg-slate-50/30'
          : 'border-slate-200/90 hover:border-slate-300 hover:shadow-xs'
      }`}
    >
      {/* Vùng bên trái: Nút Checkbox tròn + Tiêu đề + Metadata */}
      <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
        
        {/* Nút check tròn kiểu minimal */}
        <button
          onClick={() => onToggleStatus(todo._id, isDone ? 'Pending' : 'Done')}
          className="mt-0.5 sm:mt-0 shrink-0 transition-transform active:scale-90"
          title={isDone ? 'Đánh dấu chưa xong' : 'Đánh dấu hoàn thành'}
          aria-label={isDone ? `Đánh dấu ${todo.title} chưa xong` : `Đánh dấu ${todo.title} hoàn thành`}
        >
          {isDone ? (
            <div className="w-5 h-5 rounded-full bg-emerald-50 border-2 border-emerald-500 text-emerald-600 flex items-center justify-center">
              <svg className="w-3 h-3 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          ) : (
            <div className="h-5 w-5 rounded-full border-2 border-slate-300 bg-white transition-colors hover:border-[#A95135]"></div>
          )}
        </button>

        {/* Nội dung công việc */}
        {isEditing ? (
          <form onSubmit={handleSave} className="flex-1 space-y-2 w-full py-1">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Nội dung công việc..."
              className="w-full px-3 py-1.5 text-xs sm:text-sm border border-indigo-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-100"
              autoFocus
              maxLength={200}
            />
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="text"
                placeholder="Tên sách liên kết (ví dụ: Atomic Habits)..."
                value={editBookTitle}
                onChange={(e) => setEditBookTitle(e.target.value)}
                className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs"
              />
              <input
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs"
              />
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value)}
                className="px-2 py-1 border border-slate-200 rounded-lg text-xs"
              >
                <option value="High">Ưu tiên cao</option>
                <option value="Medium">Trung bình</option>
                <option value="Low">Nhẹ nhàng</option>
              </select>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                aria-label="Trạng thái công việc"
              >
                <option value="Pending">Chưa bắt đầu</option>
                <option value="In-progress">Đang thực hiện</option>
                <option value="Done">Đã hoàn thành</option>
              </select>
              <button
                type="submit"
                className="px-3 py-1 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 text-xs"
              >
                Lưu
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs hover:bg-slate-200"
              >
                Hủy
              </button>
            </div>
          </form>
        ) : (
          <div className="flex-1 min-w-0">
            {/* Tiêu đề mục tiêu */}
            <h4
              onClick={() => setIsEditing(true)}
              className={`cursor-pointer truncate text-sm font-semibold transition-colors hover:text-[#A95135] ${
                isDone ? 'line-through text-slate-400 font-normal' : 'text-slate-800 font-bold'
              }`}
              title="Bấm để chỉnh sửa"
            >
              {todo.title}
            </h4>

            {/* Dòng phụ: Ngày hạn chót · Tên sách */}
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
              {formattedDate ? (
                <span className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] ${isOverdue ? 'bg-rose-50 font-semibold text-rose-700' : 'text-slate-500'}`}>
                  <svg className={`h-3.5 w-3.5 ${isOverdue ? 'text-rose-500' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {formattedDate}
                  {isOverdue && <span className="font-semibold">· Quá hạn</span>}
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">Chưa đặt hạn</span>
              )}

              {todo.bookTitle && (
                <>
                  <span className="text-slate-300 font-bold">·</span>
                  <span className="flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#A95135] hover:underline">
                    <svg className="h-3.5 w-3.5 text-[#B85B39]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    {todo.bookTitle}
                  </span>
                </>
              )}
              {!isEditing && (
                <select
                  value={todo.status || 'Pending'}
                  onChange={(e) => onToggleStatus(todo._id, e.target.value)}
                  aria-label={`Trạng thái: ${todo.title}`}
                  className={`max-w-36 rounded-full border px-2 py-1 text-[10px] font-bold outline-none transition focus:ring-2 focus:ring-[#B85B39]/20 ${
                    isDone
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : todo.status === 'In-progress'
                        ? 'border-[#E8D8CE] bg-[#FCF5F0] text-[#91452E]'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  <option value="Pending">Chưa bắt đầu</option>
                  <option value="In-progress">Đang thực hiện</option>
                  <option value="Done">Đã hoàn thành</option>
                </select>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Vùng bên phải: Badge Mức độ ưu tiên + Nút Xóa */}
      <div className="flex items-center gap-3 shrink-0">
        
        {/* Badge Mức độ ưu tiên chuẩn như ảnh mẫu */}
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-lg shadow-2xs whitespace-nowrap ${currentPriority.badgeClass}`}
        >
          {currentPriority.label}
        </span>

        {/* Nút Xóa (Trash icon xám nhạt tinh tế) */}
        <button
          onClick={() => onDelete(todo._id)}
          className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-500"
          title="Xóa công việc này"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
