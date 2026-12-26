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
- Cửa hàng dùng bộ ảnh và danh sách cây của dự án. Không hiển thị địa chỉ hay email cửa hàng chưa được xác nhận. Website ghi nhận đơn COD, không tự điều phối giao hàng hoặc thu tiền.

## Gửi và xử lý liên hệ

1. Mở [Liên hệ](http://127.0.0.1:3180/#/lien-he). Nhập họ tên, email và câu hỏi. Có thể bắt đầu từ trang chi tiết cây hoặc trang nhận đơn để điền trước tên cây hay mã đơn.
2. Sau khi gửi, sao chép mã riêng. Mã gần nhất được giữ trong tab hiện tại. Ai có mã có thể đọc nội dung và câu trả lời. Xóa mã khỏi tab nếu dùng máy chung. Không chia sẻ mã trên mạng.
3. Đăng nhập [Quản trị → Liên hệ](http://127.0.0.1:3180/#/quan-tri/lien-he). Dùng Làm mới nếu đang mở trang ở cửa sổ khác. Tìm theo tên, email, mã quản trị hoặc nội dung. Gửi phản hồi để chuyển sang Đã xử lý. Có thể đánh dấu riêng, mở lại và cập nhật phản hồi. Trang chỉ giữ câu trả lời mới nhất.
4. Khách mở [Tra cứu phản hồi](http://127.0.0.1:3180/#/tra-cuu) và dùng mã riêng. Phản hồi xuất hiện trên website. Không tự gửi email. Mã LH trong hộp thư quản trị không dùng để tra cứu.

Máy chủ nhận POST /api/contacts, cho tra cứu bằng POST /api/contacts/lookup, trả hộp thư qua GET /api/admin/data và cập nhật qua PATCH /api/admin/contacts/:id. Mã tra cứu được tạo ngẫu nhiên, chỉ lưu bản băm ở máy chủ. Kho JSON cũ được mở nguyên trạng và thêm contacts khi ghi dữ liệu. Không đưa kho dữ liệu riêng lên Git.

## Dữ liệu và mã nguồn

| Đường dẫn | Nội dung |
|---|---|
| `src/main.jsx`, `src/catalog.jsx`, `src/cart.jsx` | React, điều hướng, tìm và lọc, chi tiết, giỏ và đơn hàng. |
| `src/contact.jsx` | Biểu mẫu, tra cứu phản hồi và hộp thư quản trị. |
| `src/admin.jsx`, `src/stats.jsx`, `src/summary.mjs` | Quản trị và thống kê. |
| `src/api.mjs`, `src/common.jsx`, `src/style.css` | Gửi yêu cầu API, thành phần dùng chung, Bootstrap, Flexbox, Grid và bố cục màn hình nhỏ. |
| `server/index.js`, `server/app.js` | Máy chủ Express, tính giá, kiểm tra dữ liệu và xử lý đơn. |
| `server/auth.js` | Phiên đăng nhập 30 phút không hoạt động, Argon2id, kiểm tra quyền và CSRF. |
| `server/store.js` | Đọc và ghi dữ liệu cục bộ hoặc MongoDB. |
| `data/products.json`, `public/images` | 10 cây khởi tạo và hình minh họa. |
| `docs/kiem-tra.js`, `tests/shop.test.js` | Kiểm tra dữ liệu và chạy API với thư mục thử độc lập. |

Khi chưa cấu hình MongoDB, dữ liệu lưu trong `.local/store.json`, được tạo một lần từ tệp mẫu. Thay đổi tệp mẫu không sửa đơn hoặc sản phẩm đã lưu. Sao lưu thư mục này khi máy chủ đã dừng. Không chia sẻ dữ liệu hoặc đưa lên Git. Giỏ hàng lưu ở trình duyệt. Phiên đăng nhập cục bộ kết thúc khi máy chủ khởi động lại.

Kiểm thử mặc định dùng thư mục JSON riêng. Để lặp lại kiểm thử MongoDB, cần có máy chủ MongoDB thử trên `127.0.0.1:27193`. Chạy `$env:GS_TEST_MONGO='1'` rồi `npm.cmd test` trong PowerShell. Bộ thử tạo cơ sở dữ liệu tên ngẫu nhiên và xóa cơ sở dữ liệu này khi kết thúc. Dùng `Remove-Item Env:GS_TEST_MONGO` để trở lại kiểm thử mặc định. Khi chọn MongoDB, LH04 dùng thêm một cơ sở dữ liệu thử riêng để kiểm tra kho cũ chưa có hộp thư. Bộ thử tự dọn cả hai cơ sở dữ liệu. Ngày 26/12/2026, cả JSON và MongoDB 8.0.12 cục bộ đều đạt 18/18 nhóm, gồm 5 nhóm liên hệ. Đã dừng máy chủ MongoDB thử. Xem [bảng kiểm](docs/kiem-thu.md).

Khi cần thử Atlas, đặt `MONGODB_URI` và `MONGODB_DB_NAME` trong `.env` ở máy cá nhân và dùng cơ sở dữ liệu mới dành riêng cho bài tập. Chạy lại máy chủ và tạo tài khoản trên dữ liệu mới. Hai nơi lưu độc lập, không tự chuyển đơn cũ. Bản Atlas chưa kiểm thử. Việc đưa lên mạng cần cấu hình HTTPS, khóa `SESSION_SECRET`, phiên MongoDB và giao diện gọi API cùng nguồn. Chưa triển khai trực tuyến.

[Phạm vi và kế hoạch](docs/project-plan.md) · [Bảng kiểm thử](docs/kiem-thu.md) · [Nhật ký AI](docs/nhat-ky.md) · [Nguồn hình minh họa](docs/hinh-anh.md)
