# GreenSpace

Tiểu luận cá nhân môn Thiết kế và Lập trình Web nâng cao. Khách chọn cây và đặt hàng COD. Một quản trị viên quản lý danh mục, sản phẩm, tồn kho, đơn và thống kê.

## Chạy trên Windows

1. Nhấp đúp `Chay-GreenSpace.cmd` trong thư mục này. Giữ cửa sổ máy chủ khi dùng website. Nếu trang chưa tự mở, vào [cửa hàng](http://127.0.0.1:3180/).
2. Mở [Quản trị](http://127.0.0.1:3180/#/quan-tri) ở cuối trang. Lần đầu, đặt mật khẩu riêng từ 12 ký tự cho `admin`. Lần sau dùng mật khẩu đã tạo. Đăng xuất sau khi dùng. Tài khoản này chỉ dùng cho GreenSpace.
3. Nhấn Ctrl + C trong cửa sổ máy chủ để dừng khi chạy từ Terminal. Mở lại bằng tệp lệnh khi cần. Mở trực tiếp index.html sẽ thiếu API.

Nếu dùng VS Code, mở thư mục `greenspace`, chọn Terminal → New Terminal. Máy hiện dùng Node.js 24 và đã có thư viện. Với bản sao mới, chạy `npm.cmd ci` một lần.

```powershell
npm.cmd test
npm.cmd run dev
```

Lệnh dev dựng giao diện rồi chạy Express. Sau khi sửa mã, dừng và chạy lại lệnh này. Nếu đã dựng xong và mã không đổi, dùng `npm.cmd start`. Phiên bản trên máy chỉ lắng nghe tại 127.0.0.1.

## Thử quy trình bán hàng

- Thêm hai Sen đá và một Trầu bà. Theo giá ban đầu, tổng là 155.000 đ. Dùng thông tin giả, nhập số di động Việt Nam 10 chữ số và địa chỉ mẫu. Ghi lại mã đơn.
- Vào Quản trị → Đơn hàng → Xem đơn. Xác nhận, chuyển sang đang giao, rồi đã giao. Chỉ đơn đã giao được cộng vào thống kê theo tháng giao tại Việt Nam. Có thể hủy đơn đang chờ.
- Số tồn cập nhật thủ công ở Sản phẩm → Sửa. Bản này kiểm tra số còn khi đặt và xác nhận, chưa giữ hàng tự động cho các đơn đồng thời. Dùng nút Làm mới khi có đơn mới từ cửa sổ khác.
- Hình, giá, thông tin chăm sóc và địa chỉ cửa hàng là dữ liệu minh họa. Không có giao hàng hoặc thu tiền thật.

## Dữ liệu và mã nguồn

| Đường dẫn | Nội dung |
|---|---|
| `src/main.jsx`, `src/catalog.jsx`, `src/cart.jsx` | React, điều hướng, tìm và lọc, chi tiết, giỏ và đơn hàng. |
| `src/admin.jsx`, `src/stats.jsx`, `src/summary.mjs` | Quản trị và thống kê. |
| `src/api.mjs`, `src/common.jsx`, `src/style.css` | Gửi yêu cầu API, thành phần dùng chung, Bootstrap, Flexbox, Grid và bố cục màn hình nhỏ. |
| `server/index.js`, `server/app.js` | Máy chủ Express, tính giá, kiểm tra dữ liệu và xử lý đơn. |
| `server/auth.js` | Phiên đăng nhập 30 phút không hoạt động, Argon2id, kiểm tra quyền và CSRF. |
| `server/store.js` | Đọc và ghi dữ liệu cục bộ hoặc MongoDB. |
| `data/products.json`, `public/images` | 10 cây khởi tạo và hình minh họa. |
| `docs/kiem-tra.js`, `tests/shop.test.js` | Kiểm tra dữ liệu và chạy API với thư mục thử độc lập. |

Khi chưa cấu hình MongoDB, dữ liệu lưu trong `.local/store.json`, được tạo một lần từ tệp mẫu. Thay đổi tệp mẫu không sửa đơn hoặc sản phẩm đã lưu. Sao lưu thư mục này khi máy chủ đã dừng. Không chia sẻ dữ liệu hoặc đưa lên Git. Giỏ hàng lưu ở trình duyệt. Phiên đăng nhập cục bộ kết thúc khi máy chủ khởi động lại.

Kiểm thử mặc định dùng thư mục JSON riêng. Để lặp lại kiểm thử MongoDB, cần có máy chủ MongoDB thử trên `127.0.0.1:27193`. Chạy `$env:GS_TEST_MONGO='1'` rồi `npm.cmd test` trong PowerShell. Bộ thử tạo cơ sở dữ liệu tên ngẫu nhiên và xóa cơ sở dữ liệu này khi kết thúc. Dùng `Remove-Item Env:GS_TEST_MONGO` để trở lại kiểm thử mặc định. Máy chủ MongoDB thử ngày 25/12 đã dừng.

Khi cần thử Atlas, đặt `MONGODB_URI` và `MONGODB_DB_NAME` trong `.env` ở máy cá nhân và dùng cơ sở dữ liệu mới dành riêng cho bài tập. Chạy lại máy chủ và tạo tài khoản trên dữ liệu mới. Hai nơi lưu độc lập, không tự chuyển đơn cũ. Bản Atlas chưa kiểm thử. Việc đưa lên mạng cần cấu hình HTTPS, khóa `SESSION_SECRET`, phiên MongoDB và giao diện gọi API cùng nguồn. Chưa triển khai trực tuyến.

[Phạm vi và kế hoạch](docs/project-plan.md) · [Bảng kiểm thử](docs/kiem-thu.md) · [Nhật ký AI](docs/nhat-ky.md) · [Nguồn hình minh họa](docs/hinh-anh.md)
