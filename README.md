# 📚 Sách Nhà — Sách giấy chọn lọc, giao tận nhà

Đồ án tốt nghiệp: **Phát triển website bán sách trực tuyến tích hợp chatbot AI hỗ trợ tư vấn sách và quản lý công việc cá nhân.**

- **Sinh viên:** Phạm Tuấn Phong — MSV 2310900081 — Lớp K23CNT1
- **GVHD:** ThS. Lê Trọng Nhất — Trường Đại học Nguyễn Trãi

## Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Frontend | ReactJS (Vite), Tailwind CSS, React Router DOM |
| Backend | Node.js thuần (module `http`, không dùng Express) |
| Cơ sở dữ liệu | MongoDB Atlas + Mongoose |
| AI Chatbot | Google Gemini qua `@google/genai` SDK |
| Xác thực | JWT + bcryptjs |

## Yêu cầu

- Node.js ≥ 18
- MongoDB (Atlas hoặc cục bộ)
- Tài khoản Google AI Studio (lấy API key)

## Cài đặt

### 1. Clone dự án

```bash
git clone <repo-url>
cd 2310900081_K23CNT1_PhamTuanPhong_DATN
```

### 2. Cài thư viện (một lệnh duy nhất)

```bash
npm run install:all
```

Lệnh này cài thư viện cho cả thư mục gốc, `server/` và `client/`.

### 3. Cấu hình biến môi trường

**Server:** sao chép `server/.env.example` thành `server/.env` rồi điền giá trị:

```bash
cd server
cp .env.example .env
```

| Biến | Mô tả |
|---|---|
| `MONGO_URI` | Chuỗi kết nối MongoDB Atlas hoặc `mongodb://127.0.0.1:27017/bookstore_db` |
| `JWT_SECRET` | Chuỗi bí mật bất kỳ, đủ dài |
| `GEMINI_API_KEY` | API key từ Google AI Studio |
| `GEMINI_MODEL` | Tên model Gemini (ví dụ `gemini-3.5-flash-lite`) |
| `ADMIN_EMAIL` | Email tài khoản admin (dùng cho seed) |
| `ADMIN_PASSWORD` | Mật khẩu admin ≥ 8 ký tự (dùng cho seed) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | Máy chủ email; Gmail thường dùng `smtp.gmail.com`, cổng `587`, `false` |
| `SMTP_USER`, `SMTP_PASS` | Tài khoản gửi thư và mật khẩu ứng dụng SMTP (Gmail cần App Password) |
| `SMTP_FROM` | Địa chỉ hiển thị ở trường người gửi; nên trùng với `SMTP_USER` |

Chức năng quên mật khẩu yêu cầu cấu hình SMTP trong `server/.env`. Với Gmail, hãy bật xác minh 2 bước và tạo **Mật khẩu ứng dụng** để điền vào `SMTP_PASS`; không dùng mật khẩu Gmail thông thường. Liên kết đặt lại chỉ sử dụng một lần và hết hạn sau 15 phút.

**Client:** sao chép `client/.env.example` thành `client/.env`:

```bash
cd client
cp .env.example .env
```

Mặc định `VITE_API_URL=http://localhost:5000` — chỉ cần sửa nếu backend chạy cổng khác.

### 4. Khởi tạo dữ liệu mẫu (chạy một lần)

```bash
npm run seed
```

Tạo tài khoản Admin và 20+ sách mẫu. Có thể chạy lại nhiều lần mà không tạo trùng.

### 5. Chạy ứng dụng

```bash
npm run dev
```

Lệnh này chạy đồng thời Backend (cổng 5000) và Frontend (cổng 5173). Mở trình duyệt tại `http://localhost:5173`.

Nếu muốn chạy riêng từng phần:

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

## Cấu trúc dự án

```
├── package.json           Script chạy chung (concurrently)
├── server/
│   ├── config/            Kết nối DB, cấu hình AI
│   ├── controllers/       Xử lý logic nghiệp vụ
│   ├── models/            Schema Mongoose
│   ├── routes/            Định tuyến API
│   ├── middleware/        Xác thực, phân quyền, giới hạn tần suất
│   ├── utils/             Router tự viết, tiện ích HTTP, validator
│   ├── scripts/           Script seed dữ liệu
│   └── server.js          Điểm khởi chạy
└── client/
    ├── src/
    │   ├── components/    Thành phần dùng chung
    │   ├── pages/         Các trang
    │   ├── context/       React Context (Auth, Cart)
    │   └── services/      Gọi API
    └── ...
```

## Các phân hệ

1. **Xác thực người dùng** — Đăng ký, đăng nhập, phân quyền Customer/Admin
2. **Danh mục sách** — Tra cứu, lọc, phân trang, CRUD (Admin)
3. **Đặt hàng** — Giỏ hàng, thanh toán COD/Online (mô phỏng), quản lý trạng thái
4. **Chatbot AI** — Tư vấn sách bằng Google Gemini, có fallback khi lỗi
5. **Todo-list** — Quản lý công việc cá nhân
