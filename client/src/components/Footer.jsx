import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-20 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Cột 1: Thông tin thương hiệu */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
                B
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                BookStore<span className="text-amber-400">AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hệ thống bán sách trực tuyến thông minh tích hợp Trợ lý Trí tuệ Nhân tạo Gemini và Module Quản lý công việc cá nhân.
            </p>
            <div className="text-xs text-slate-400 space-y-1">
              <p>📍 Trường Đại học Nguyễn Trãi — Hà Nội</p>
              <p>📞 Hỗ trợ: 0981 907 669</p>
              <p>✉️ Email: phongpham293@gmail.com</p>
            </div>
          </div>

          {/* Cột 2: Danh mục nhanh */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Danh mục sách</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/books?category=L%E1%BA%ADp+tr%C3%ACnh" className="hover:text-blue-400 transition-colors">Sách Lập trình & CNTT</Link></li>
              <li><Link to="/books?category=V%C4%83n+h%E1%BB%8Dc" className="hover:text-blue-400 transition-colors">Văn học & Nghệ thuật</Link></li>
              <li><Link to="/books?category=Kinh+t%E1%BA%BF" className="hover:text-blue-400 transition-colors">Kinh tế & Khởi nghiệp</Link></li>
              <li><Link to="/books?category=K%E1%BB%B9+n%C4%83ng" className="hover:text-blue-400 transition-colors">Kỹ năng sống & Phát triển</Link></li>
            </ul>
          </div>

          {/* Cột 3: Tính năng chính */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Tính năng hệ thống</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/books" className="hover:text-blue-400 transition-colors">Kho sách tổng hợp</Link></li>
              <li><span className="text-blue-400 font-medium">Chatbot AI Gemini tư vấn sách 24/7</span></li>
              <li><Link to="/todos" className="hover:text-blue-400 transition-colors">Quản lý mục tiêu đọc sách (Todo)</Link></li>
              <li><Link to="/cart" className="hover:text-blue-400 transition-colors">Giỏ hàng & Đặt mua nhanh</Link></li>
            </ul>
          </div>

          {/* Cột 4: Thông tin đồ án */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Đồ án tốt nghiệp</h4>
            <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 text-xs space-y-1.5">
              <p className="text-slate-400 font-semibold text-white">Sinh viên thực hiện:</p>
              <p className="text-blue-400 font-bold text-sm">Phạm Tuấn Phong</p>
              <p className="text-slate-400">Mã sinh viên: <span className="text-slate-200">2310900081</span></p>
              <p className="text-slate-400">Lớp: <span className="text-slate-200">K23CNT1</span></p>
              <p className="text-slate-400">GVHD: <span className="text-slate-200">ThS. Lê Trọng Nhất</span></p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 text-center text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 BookStore AI. Bản quyền thuộc về Phạm Tuấn Phong — Khoa CNTT & CĐS, Đại học Nguyễn Trãi.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-300">ReactJS</span>
            <span>•</span>
            <span className="hover:text-slate-300">Node.js</span>
            <span>•</span>
            <span className="hover:text-slate-300">MongoDB</span>
            <span>•</span>
            <span className="hover:text-slate-300">Google Gemini AI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

