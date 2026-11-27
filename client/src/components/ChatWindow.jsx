import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { chatService } from '../services/chatService.js';
import { bookService } from '../services/bookService.js';

export default function ChatWindow() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Xin chào! Tôi là trợ lý AI của Sách Nhà. Bên mình bán sách giấy và giao tận nhà. Bạn muốn tìm sách về chủ đề gì?',
      recommendedBooks: [],
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // 1. Tải danh sách thể loại từ DB để cập nhật câu chào động
  useEffect(() => {
    async function loadDynamicCategories() {
      try {
        const categories = await bookService.getCategories();
        if (Array.isArray(categories) && categories.length > 0) {
          const listStr = categories.join(', ');
          setMessages((prev) =>
            prev.map((m) =>
              m.id === 'welcome'
                ? {
                    ...m,
                    text: `Xin chào! Tôi là trợ lý AI của Sách Nhà. Bên mình bán sách giấy và giao tận nhà. Bạn muốn tìm sách về chủ đề gì (${listStr})?`,
                  }
                : m
            )
          );
        }
      } catch (e) {
        console.warn('Không thể tải thể loại cho Chatbot:', e);
      }
    }
    loadDynamicCategories();
  }, []);

  // Tự động cuộn xuống tin nhắn mới nhất
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend = null) => {
    const text = typeof textToSend === 'string' ? textToSend : inputMessage;
    if (!text || !text.trim() || isLoading) return;

    const userMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: text.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Chuẩn bị 6 lượt hội thoại gần nhất cho history
      const history = messages.slice(-6).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }));

      const res = await chatService.getRecommendation(text.trim(), history);

      const botMessage = {
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: res.replyText || 'Dưới đây là một số tựa sách gợi ý phù hợp cho bạn:',
        recommendedBooks: res.recommendedBooks || [],
        isFallback: res.fallback || false,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch {
      // Fallback khi mất mạng hoặc backend lỗi
      setMessages((prev) => [
        ...prev,
        {
          id: `bot_err_${Date.now()}`,
          sender: 'bot',
          text: 'Hệ thống tư vấn AI đang bận xử lý hoặc kết nối gián đoạn. Bạn có thể tham khảo các đầu sách nổi bật trên trang chủ nhé!',
          recommendedBooks: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // 3 câu hỏi demo được người dùng chỉ định
  const quickPrompts = [
    'Gợi ý sách lập trình web dưới 200k',
    'Cuốn nào còn nhiều hàng nhất?',
    'Mình mới học Python, nên đọc gì trước?',
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      
      {/* Nút tròn bật/tắt cửa sổ chat */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-[#9A4D32] via-[#B85B39] to-[#C96E45] text-white shadow-xl shadow-[#9A4D32]/30 transition-all duration-300 hover:scale-110 active:scale-95"
          title="Mở Trợ lý AI Tư vấn Sách"
        >
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500 border-2 border-white"></span>
          </span>
        </button>
      )}

      {/* Khung Chat Window */}
      {isOpen && (
        <div className="w-[360px] sm:w-[420px] h-[570px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-scale-up">
          
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#9A4D32] via-[#B85B39] to-[#C96E45] p-4 text-white shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-bold text-lg">
                🤖
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight flex items-center gap-1.5">
                  AI Tư Vấn Sách
                  <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded text-white font-medium">Gemini</span>
                </h3>
                <p className="flex items-center gap-1 text-[11px] text-orange-50">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Sẵn sàng phản hồi
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-white"
              title="Thu nhỏ"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Vùng tin nhắn */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FCFAF8] p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'rounded-br-none bg-[#A95135] text-white'
                      : 'rounded-bl-none border border-[#EDE2D9] bg-white text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>

                {/* Danh sách thẻ sách được AI gợi ý kèm nút mua */}
                {msg.recommendedBooks && msg.recommendedBooks.length > 0 && (
                  <div className="w-full mt-2.5 space-y-2">
                    <p className="flex items-center gap-1 text-[11px] font-bold text-[#9A4D32]">
                      📖 Sách đề xuất phù hợp:
                    </p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {msg.recommendedBooks.map((b) => (
                        <Link
                          key={b._id}
                          to={`/books/${b._id}`}
                          onClick={() => setIsOpen(false)}
                          className="group flex items-center gap-2.5 rounded-xl border border-[#EDE2D9] bg-white p-2 transition-all hover:border-[#D6A48C] hover:bg-[#FCF5F0]"
                        >
                          <div className="w-10 h-14 rounded-md overflow-hidden bg-slate-100 shadow-2xs shrink-0 flex items-center justify-center">
                            <img
                              src={b.imageUrl || 'https://placehold.co/300x400?text=Book'}
                              alt={b.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="truncate text-xs font-bold text-slate-800 group-hover:text-[#9A4D32]">
                              {b.title}
                            </h4>
                            <p className="text-[10px] text-slate-500 truncate">
                              {b.author} • <span className="text-[#A95135]">{b.category}</span>
                              {b.stock !== undefined && (
                                <span className="ml-1 text-slate-400">· Còn {b.stock}</span>
                              )}
                            </p>
                            <p className="mt-0.5 text-xs font-extrabold text-[#9A4D32]">
                              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(b.price)}
                            </p>
                          </div>
                          <span className="pr-1 text-xs font-bold text-[#9A4D32] transition-transform group-hover:translate-x-0.5">
                            Xem & Mua →
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Hiệu ứng gõ (Typing animation) khi đang chờ AI phản hồi */}
            {isLoading && (
              <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-2xl rounded-bl-none border border-slate-200/80 max-w-[100px] shadow-xs">
                <span className="typing-dot h-2 w-2 rounded-full bg-[#B85B39]"></span>
                <span className="typing-dot h-2 w-2 rounded-full bg-[#B85B39]"></span>
                <span className="typing-dot h-2 w-2 rounded-full bg-[#B85B39]"></span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Gợi ý câu hỏi nhanh (Quick Prompts) - Cho xuống dòng dạng tag hoàn chỉnh */}
          <div className="border-t border-[#EDE2D9] bg-[#F8F3EF] p-2.5">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 px-0.5">
              💡 Gợi ý câu hỏi nhanh:
            </p>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {quickPrompts.map((prompt, i) => (
                <button
                  key={i}
                  disabled={isLoading}
                  onClick={() => handleSendMessage(prompt)}
                  className="flex shrink-0 items-center gap-1 rounded-xl border border-[#E8D8CE] bg-white px-2.5 py-1.5 text-left text-[11px] leading-tight text-slate-700 shadow-sm transition-all hover:border-[#C98A6F] hover:bg-[#FCF5F0] hover:text-[#91452E] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="font-bold text-[#B85B39]">›</span>
                  <span>{prompt}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Ô nhập tin nhắn */}
          <div className="border-t border-[#EDE2D9] bg-white p-3">
            <div className="relative flex items-center">
              <input
                ref={inputRef}
                type="text"
                placeholder="Nhắn câu hỏi của bạn..."
                maxLength={500}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                className="w-full rounded-xl bg-[#F7F4F1] py-2.5 pl-3 pr-20 text-xs transition-all focus:border-[#B85B39] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B85B39]/20 disabled:opacity-50 sm:text-sm"
              />
              <div className="absolute right-2 flex items-center gap-1">
                <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                  {inputMessage.length}/500
                </span>
                
                {/* Nút gửi với icon mũi tên máy bay giấy chuẩn Telegram / Messenger */}
                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  disabled={!inputMessage.trim() || isLoading}
                  className="group flex items-center justify-center rounded-xl bg-[#A95135] p-2 text-white shadow-sm transition-all hover:bg-[#91452E] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                  title="Gửi câu hỏi"
                >
                  <svg
                    className="w-4 h-4 fill-current transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    viewBox="0 0 24 24"
                  >
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
