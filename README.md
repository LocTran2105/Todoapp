# Todo App: Quản lý công việc

Ứng dụng web giúp nhân viên theo dõi công việc được giao: thêm, sửa, xóa, đánh dấu hoàn thành, lọc và thống kê.

- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB Atlas
- **Frontend:** React (Vite)
- **Triển khai:** Render (backend), Vercel (frontend)

## Cấu trúc thư mục

```
backend/
  src/models/Task.js               Cấu trúc dữ liệu công việc
  src/controllers/taskController.js  Xử lý và kiểm tra dữ liệu
  src/routes/tasks.js              Khai báo API
  test/tasks.test.js               Kiểm thử API
frontend/
  src/App.jsx                      Trang chính
  src/components/                  Form, bảng, danh sách, bộ lọc, thống kê
  src/api.js                       Gọi API backend
render.yaml                        Cấu hình Render
```

## Chạy trên máy

Cần Node.js 20.19 trở lên. Mở hai cửa sổ terminal.

**Terminal 1 (backend):**

```bash
cd backend
npm install
npm run dev:memory
```

`dev:memory` dùng database tạm trong RAM để chạy thử ngay, tắt server là mất dữ liệu. Khi đã có Atlas, sao chép `.env.example` thành `.env`, điền `MONGODB_URI` rồi chạy `npm run dev`.

**Terminal 2 (frontend):**

```bash
cd frontend
npm install
npm run dev
```

Mở http://localhost:5173

## API

| Phương thức | Đường dẫn | Chức năng |
|---|---|---|
| GET | `/api/tasks?filter=all\|completed\|incomplete\|high\|overdue` | Danh sách và lọc |
| GET | `/api/tasks/stats` | Thống kê |
| GET | `/api/tasks/:id` | Chi tiết một công việc |
| POST | `/api/tasks` | Thêm |
| PUT | `/api/tasks/:id` | Cập nhật tên, mô tả, hạn, ưu tiên |
| PATCH | `/api/tasks/:id/status` | Đánh dấu hoàn thành / chưa hoàn thành |
| DELETE | `/api/tasks/:id` | Xóa |
| GET | `/api/health` | Kiểm tra server |

Ví dụ dữ liệu khi thêm:

```json
{ "title": "Viết báo cáo", "description": "Báo cáo tuần", "deadline": "2027-01-15", "priority": "High" }
```

## Quy ước nghiệp vụ

- Bắt buộc có tên công việc, ngày hết hạn và mức độ ưu tiên. Mô tả có thể để trống.
- Công việc **quá hạn** khi chưa hoàn thành và hạn trước ngày hôm nay (giờ Việt Nam). Hạn đúng hôm nay chưa tính là quá hạn.
- Cột **Sắp đến hạn** gồm việc chưa hoàn thành có hạn trong 3 ngày tới.
- Cho phép nhập hạn trong quá khứ (có cảnh báo) để ghi lại việc đang trễ.
- Ứng dụng chưa có đăng nhập (đề bài không yêu cầu), nên ai có địa chỉ đều xem và sửa được dữ liệu.

## Triển khai

### 1. MongoDB Atlas

1. Đăng ký tại https://www.mongodb.com/cloud/atlas và tạo cluster **Free**.
2. **Database Access:** tạo user và mật khẩu.
3. **Network Access:** thêm `0.0.0.0/0` để Render kết nối được.
4. **Connect → Drivers:** sao chép chuỗi kết nối, điền mật khẩu và thêm tên database `todoapp` trước dấu `?`:

```
mongodb+srv://user:matkhau@cluster0.xxxxx.mongodb.net/todoapp?retryWrites=true&w=majority
```

Mật khẩu có ký tự đặc biệt (`@ : / # ?`) phải mã hóa URL, nên dùng mật khẩu chỉ gồm chữ và số. Nếu chạy trên máy báo lỗi `querySrv ECONNREFUSED` hoặc `ETIMEOUT`, thêm `DNS_SERVERS=8.8.8.8,1.1.1.1` vào `backend/.env`.

### 2. GitHub

Tạo repository trống trên GitHub, rồi chạy tại thư mục gốc của dự án:

```bash
git init
git add .
git commit -m "Todo App"
git branch -M main
git remote add origin https://github.com/<ten-tai-khoan>/<ten-repo>.git
git push -u origin main
```

File `.env` đã được `.gitignore` loại ra. Không đưa chuỗi kết nối database lên GitHub.

### 3. Backend lên Render

1. Tại https://render.com chọn **New → Web Service** và kết nối repository.
2. Thiết lập:
   - Root Directory: `backend`
   - Build Command: `npm install --omit=dev`
   - Start Command: `npm start`
   - Instance Type: Free
3. Thêm biến môi trường:
   - `MONGODB_URI`: chuỗi kết nối ở bước 1
   - `CLIENT_URL`: tạm để `http://localhost:5173`, cập nhật ở bước 5
   - `APP_TIMEZONE`: `Asia/Ho_Chi_Minh`
4. Deploy xong, mở `https://<ten-app>.onrender.com/api/health`, thấy `{"status":"ok"}` là được.

(Có thể dùng **New → Blueprint** để Render đọc sẵn file `render.yaml`.)

### 4. Frontend lên Vercel

1. Tại https://vercel.com chọn **Add New → Project** và import repository.
2. Root Directory: `frontend` (Framework: Vite).
3. Thêm biến môi trường `VITE_API_URL` = `https://<ten-app>.onrender.com` (không có `/` ở cuối).
4. Bấm **Deploy**.

Nếu đổi `VITE_API_URL` sau này, phải **Redeploy** thì mới có hiệu lực.

### 5. Nối hai phía

Trên Render, sửa `CLIENT_URL` thành địa chỉ chính thức của Vercel, ví dụ `https://todo-app.vercel.app`, rồi lưu để Render deploy lại.

Gói miễn phí của Render sẽ ngủ khi không dùng, lần truy cập đầu có thể mất khoảng 1 phút.

## Kiểm thử

Kiểm thử API tự động (lần đầu sẽ tải MongoDB về máy):

```bash
cd backend
npm test
```

Kiểm thử thủ công sau khi triển khai:

| STT | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Bấm thêm khi để trống tên và ngày | Báo lỗi, không lưu |
| 2 | Thêm công việc hợp lệ | Xuất hiện trong danh sách, tổng số tăng 1 |
| 3 | Sửa tên và mức ưu tiên | Hiển thị nội dung mới |
| 4 | Đánh dấu hoàn thành rồi bỏ đánh dấu | Trạng thái và thống kê đổi theo |
| 5 | Thêm công việc có hạn hôm qua | Nằm ở mục Quá hạn |
| 6 | Bấm từng bộ lọc | Chỉ hiện công việc đúng điều kiện |
| 7 | Bấm Xóa rồi Hủy | Công việc còn nguyên |
| 8 | Bấm Xóa rồi xác nhận | Công việc bị xóa khỏi database |
| 9 | Tải lại trang | Dữ liệu vẫn còn |
