import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('bookstore_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Tự động lưu giỏ hàng vào localStorage khi có thay đổi
  useEffect(() => {
    localStorage.setItem('bookstore_cart', JSON.stringify(cart));
  }, [cart]);

  // Thêm sách vào giỏ
  const addToCart = (book, quantity = 1) => {
    if (!book || !book._id) return { success: false, message: 'Dữ liệu sách không hợp lệ' };
    if (book.stock <= 0) return { success: false, message: 'Sách này hiện đã hết hàng' };

    let addedSuccessfully = true;
    let message = 'Đã thêm vào giỏ hàng thành công';

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.book._id === book._id);
      if (existingIndex > -1) {
        const currentQty = prev[existingIndex].quantity;
        const newQty = currentQty + quantity;

        if (newQty > book.stock) {
          addedSuccessfully = false;
          message = `Kho chỉ còn ${book.stock} cuốn. Bạn đã có ${currentQty} cuốn trong giỏ.`;
          return prev;
        }

        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
        };
        return updated;
      } else {
        const qtyToAdd = Math.min(quantity, book.stock);
        return [...prev, { book, quantity: qtyToAdd }];
      }
    });

    return { success: addedSuccessfully, message };
  };

  // Cập nhật số lượng sách trong giỏ
  const updateQuantity = (bookId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(bookId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.book._id === bookId) {
          const validQty = Math.min(newQuantity, item.book.stock);
          return { ...item, quantity: validQty };
        }
        return item;
      })
    );
  };

  // Xóa một cuốn sách khỏi giỏ
  const removeFromCart = (bookId) => {
    setCart((prev) => prev.filter((item) => item.book._id !== bookId));
  };

  // Làm sạch toàn bộ giỏ hàng (sau khi đặt hàng thành công)
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('bookstore_cart');
  };

  // Tính tổng số lượng món hàng
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Tính tổng số tiền
  const totalAmount = cart.reduce((sum, item) => sum + item.quantity * item.book.price, 0);

  const value = {
    cart,
    totalItems,
    totalAmount,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart phải được sử dụng bên trong CartProvider');
  }
  return ctx;
}

