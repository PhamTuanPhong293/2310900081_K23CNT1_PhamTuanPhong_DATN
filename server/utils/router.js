/**
 * Router tự viết — thay thế Express
 * Hỗ trợ: đăng ký route với tham số, chuỗi middleware, CORS, parse body/query, error handler.
 */

import { URL } from 'node:url';
import { parseBody, sendError } from './http.js';

class Router {
  constructor() {
    this.routes = [];
    this._errorHandler = null;
  }

  /** Đăng ký error handler tuỳ chỉnh: (err, req, res) => void */
  onError(handler) {
    this._errorHandler = handler;
  }

  /* ---------- Đăng ký route ---------- */

  _add(method, path, ...handlers) {
    if (handlers.length === 0) {
      throw new Error(`Route ${method} ${path} phải có ít nhất một handler`);
    }
    // Chuyển path pattern thành regex, trích tên tham số
    const paramNames = [];
    const pattern = path.replace(/:([^/]+)/g, (_, name) => {
      paramNames.push(name);
      return '([^/]+)';
    });
    const regex = new RegExp(`^${pattern}$`);
    this.routes.push({ method, regex, paramNames, handlers });
  }

  get(path, ...h) { this._add('GET', path, ...h); }
  post(path, ...h) { this._add('POST', path, ...h); }
  put(path, ...h) { this._add('PUT', path, ...h); }
  delete(path, ...h) { this._add('DELETE', path, ...h); }

  /* ---------- Tạo handler cho http.createServer ---------- */

  handler(clientOrigin) {
    return async (req, res) => {
      try {
        // --- Thiết lập CORS ---
        const origin = clientOrigin || '*';
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Access-Control-Max-Age', '86400');

        // Preflight request
        if (req.method === 'OPTIONS') {
          res.writeHead(204);
          res.end();
          return;
        }

        // --- Parse URL và query string ---
        const parsed = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        const pathname = parsed.pathname;
        req.query = Object.fromEntries(parsed.searchParams);
        req.params = {};

        // --- Tìm route khớp (theo thứ tự đăng ký) ---
        let matchedRoute = null;
        for (const route of this.routes) {
          if (route.method !== req.method) continue;
          const match = pathname.match(route.regex);
          if (match) {
            matchedRoute = route;
            route.paramNames.forEach((name, i) => {
              req.params[name] = decodeURIComponent(match[i + 1]);
            });
            break;
          }
        }

        if (!matchedRoute) {
          sendError(res, 404, 'Không tìm thấy tài nguyên yêu cầu');
          return;
        }

        // --- Parse body cho POST / PUT ---
        if (req.method === 'POST' || req.method === 'PUT') {
          req.body = await parseBody(req);
        } else {
          req.body = {};
        }

        // --- Chạy chuỗi middleware / handler ---
        await this._runChain(matchedRoute.handlers, req, res);
      } catch (err) {
        this._handleError(err, req, res);
      }
    };
  }

  /* ---------- Chạy chuỗi middleware ---------- */

  async _runChain(handlers, req, res) {
    let idx = 0;

    const next = async (err) => {
      if (err) {
        this._handleError(err, req, res);
        return;
      }
      // Dừng nếu đã gửi phản hồi hoặc hết handler
      if (res.writableEnded || idx >= handlers.length) return;

      const fn = handlers[idx++];
      try {
        await fn(req, res, next);
      } catch (error) {
        this._handleError(error, req, res);
      }
    };

    await next();
  }

  /* ---------- Xử lý lỗi tập trung ---------- */

  _handleError(err, req, res) {
    if (res.writableEnded) return;

    if (this._errorHandler) {
      try {
        this._errorHandler(err, req, res);
        return;
      } catch (handlerErr) {
        console.error('Lỗi trong error handler:', handlerErr);
      }
    }

    // Fallback mặc định
    const statusCode = err.statusCode || 500;
    const message = statusCode === 500 ? 'Lỗi máy chủ nội bộ' : err.message;
    if (statusCode === 500) console.error('Server Error:', err);
    sendError(res, statusCode, message);
  }
}

export default Router;

