import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ChatWindow from './components/ChatWindow.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import AdminLayout from './components/AdminLayout.jsx';

import Home from './pages/Home.jsx';
import Books from './pages/Books.jsx';
import SaleBooks from './pages/SaleBooks.jsx';
import Coupons from './pages/Coupons.jsx';
import BookDetail from './pages/BookDetail.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import PaymentDemo from './pages/PaymentDemo.jsx';
import AccountSettings from './pages/AccountSettings.jsx';
import AdminAccounts from './pages/AdminAccounts.jsx';
import AdminCoupons from './pages/AdminCoupons.jsx';
import AdminCategories from './pages/AdminCategories.jsx';
import AdminAuthors from './pages/AdminAuthors.jsx';
import Authors from './pages/Authors.jsx';
import Categories from './pages/Categories.jsx';
import OrderHistory from './pages/OrderHistory.jsx';
import TodoList from './pages/TodoList.jsx';
import Login from './pages/Login.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Register from './pages/Register.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Thanh điều hướng */}
      <Navbar />

      {/* Nội dung chính của trang */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/books" element={<Books />} />
          <Route path="/sale" element={<SaleBooks />} />
          <Route path="/coupons" element={<Coupons />} />
          <Route path="/authors" element={<Authors />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/register" element={<Register />} />

          {/* Tuyến đường được bảo vệ (yêu cầu đăng nhập) */}
          <Route
            path="/checkout"
            element={
              <PrivateRoute>
                <Checkout />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <PrivateRoute>
                <OrderHistory />
              </PrivateRoute>
            }
          />
          <Route path="/payment/:id" element={<PrivateRoute><PaymentDemo /></PrivateRoute>} />
          <Route path="/account" element={<PrivateRoute><AccountSettings /></PrivateRoute>} />
          <Route
            path="/todos"
            element={
              <PrivateRoute>
                <TodoList />
              </PrivateRoute>
            }
          />

          {/* Tuyến đường Quản trị (yêu cầu quyền Admin) */}
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="accounts" element={<AdminAccounts />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="authors" element={<AdminAuthors />} />
          </Route>

          {/* Trang 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* Trợ lý AI Floating Chatbot Widget */}
      <ChatWindow />

      {/* Chân trang */}
      <Footer />
    </div>
  );
}

