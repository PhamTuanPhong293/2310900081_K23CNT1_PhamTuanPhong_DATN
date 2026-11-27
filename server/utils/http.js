/**
 * Tiện ích HTTP: đọc body JSON và gửi phản hồi chuẩn
 */

// Cho phép ảnh bìa base64 (tối đa 5 MB) đi kèm dữ liệu sách trong JSON.
const MAX_BODY_SIZE = 8 * 1024 * 1024; // 8 MB

/** Đọc và parse JSON body từ request, giới hạn 8 MB */
export function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let destroyed = false;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_SIZE && !destroyed) {
        destroyed = true;
        req.destroy();
        const err = new Error('Dữ liệu gửi lên vượt quá giới hạn cho phép (8MB)');
        err.statusCode = 400;
        reject(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (destroyed) return;
      const raw = Buffer.concat(chunks).toString('utf-8');
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error('Dữ liệu JSON không hợp lệ');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', (e) => {
      if (!destroyed) reject(e);
    });
  });
}

/** Gửi phản hồi JSON thô */
export function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

/** Phản hồi thành công: { success: true, data } */
export function sendSuccess(res, data, statusCode = 200) {
  sendJson(res, statusCode, { success: true, data });
}

/** Phản hồi lỗi: { success: false, message } */
export function sendError(res, statusCode, message) {
  sendJson(res, statusCode, { success: false, message });
}

