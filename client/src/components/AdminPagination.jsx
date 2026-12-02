import React from 'react';

export default function AdminPagination({ itemCount, page, onPageChange, pageSize = 9 }) {
  const totalPages = Math.ceil(itemCount / pageSize);
  if (totalPages <= 1) return null;

  const currentPage = Math.min(page, totalPages);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500">
        Trang <strong className="text-slate-800">{currentPage}</strong> / {totalPages} · Tối đa {pageSize} mục mỗi trang
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          ← Trang trước
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Trang sau →
        </button>
      </div>
    </div>
  );
}
