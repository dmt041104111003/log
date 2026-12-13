# Log Dashboard

Dashboard tiếng Việt dùng Vite và Bootstrap cài qua npm. Repo Git đặt tại thư mục `log`; `frontend/` là thư mục con.

```powershell
npm --prefix frontend ci
npm --prefix frontend run dev
npm --prefix frontend run build
```

Nhập tệp JSON (mảng hoặc một bản ghi) hoặc JSONL (mỗi dòng một đối tượng), tối đa 10 MB. Ví dụ:

```json
{"timestamp":"2026-12-14T08:00:00Z","module":"Đơn hàng","action":"APPROVE_ORDER","actor":"qa","resourceId":"ORD-001","requestId":"req-1","status":"SUCCESS","before":{"status":"PENDING"},"after":{"status":"APPROVED"}}
```

Dashboard hỗ trợ thống kê, lọc, tìm kiếm, phân trang và xem dữ liệu trước/sau. Không gửi tệp lên server hay lưu phiên. Chưa có backend hoặc thu log trực tiếp; không nhập tệp chứa bí mật hoặc dữ liệu không được phép xem.
