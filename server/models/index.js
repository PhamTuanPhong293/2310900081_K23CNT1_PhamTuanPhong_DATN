/**
 * Đăng ký tất cả model của hệ thống (12 collection).
 *
 * Mongoose chỉ tạo collection và index cho model đã được import.
 * Vì vậy server.js và seed.js phải import file này, nếu không các collection
 * như categories, authors, carts... sẽ không xuất hiện trong MongoDB.
 */

import User from './User.js';
import Address from './Address.js';
import Category from './Category.js';
import Author from './Author.js';
import Book from './Book.js';
import Cart from './Cart.js';
import Wishlist from './Wishlist.js';
import Review from './Review.js';
import Coupon from './Coupon.js';
import Order from './Order.js';
import Payment from './Payment.js';
import Todo from './Todo.js';

export const models = {
  User,
  Address,
  Category,
  Author,
  Book,
  Cart,
  Wishlist,
  Review,
  Coupon,
  Order,
  Payment,
  Todo,
};

/** Tạo collection và index cho toàn bộ model (gọi sau khi đã kết nối DB) */
export async function initCollections() {
  await Promise.all(Object.values(models).map((Model) => Model.init()));
}

export { User, Address, Category, Author, Book, Cart, Wishlist, Review, Coupon, Order, Payment, Todo };
