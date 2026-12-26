# GreenSpace

Tiểu luận cá nhân môn Thương mại điện tử. Khách chọn cây, đặt hàng COD hoặc chuyển khoản và xem lại đơn bằng mã riêng. Quản trị viên quản lý danh mục, sản phẩm, tồn kho, đơn hàng, xem thống kê và trả lời liên hệ.

## Chạy trên Windows

1. Nhấp đúp `Chay-GreenSpace.cmd` trong thư mục này. Giữ cửa sổ máy chủ khi dùng website. Nếu trang chưa tự mở, vào [cửa hàng](http://127.0.0.1:3181/).
2. Mở [Quản trị](http://127.0.0.1:3181/#/quan-tri) ở cuối trang. Lần đầu, đặt mật khẩu riêng từ 12 ký tự cho `admin`. Lần sau dùng mật khẩu đã tạo. Đăng xuất sau khi dùng. Tài khoản này chỉ dùng cho GreenSpace.
3. Nhấn Ctrl + C trong cửa sổ máy chủ để dừng khi chạy từ Terminal. Mở lại bằng tệp lệnh khi cần. Mở trực tiếp index.html sẽ thiếu API.

Nếu dùng VS Code, mở thư mục `greenspace`, chọn Terminal → New Terminal. Dùng Node.js 24. Lần chạy đầu cần kết nối mạng để cài thư viện. Nếu dùng Terminal, chạy `npm.cmd ci` một lần trước hai lệnh dưới đây.

```powershell
npm.cmd test
npm.cmd run dev
```

Lệnh dev dựng giao diện rồi chạy Express. Sau khi sửa mã, dừng và chạy lại lệnh này. Nếu đã dựng xong và mã không đổi, dùng `npm.cmd start`. Phiên bản trên máy chỉ lắng nghe tại 127.0.0.1.

## Thử quy trình bán hàng

1. Mở cửa hàng và trang quản trị trong hai phiên trình duyệt dùng chung một kho thử. Chọn hai Sen đá và một Trầu bà. Theo giá khởi tạo, tiền cây là 155.000 đ. Giỏ cộng phí giao một lần cho cả đơn. Giỏ nằm trong trình duyệt. Sau khi gửi đơn, lưu mã riêng để [tra cứu đơn](http://127.0.0.1:3181/#/tra-don). Mã GS- chỉ dùng để nhận diện đơn.
2. Trang quản trị đang mở kiểm tra đơn mới mỗi 5 giây. Chọn Xem danh sách → Xem đơn. Nút Gọi khách mở ứng dụng gọi điện nếu thiết bị hỗ trợ. Không có thông báo đẩy khi đóng trang.
3. Xác nhận đơn để trừ kho. Nếu thiếu bất kỳ cây nào, đơn vẫn chờ và các cây khác giữ nguyên tồn. Đơn chờ chưa giữ hàng. Đơn chờ có thể hủy mà không đổi tồn. Nếu đã xác nhận nhưng chưa nhận tiền và chưa giao đi, kiểm tra giao dịch rồi chọn **Hủy đơn và hoàn kho**. Hệ thống hoàn đúng số chậu, kể cả với cây đã ẩn.
4. Chuyển đơn đã xác nhận sang Đang giao hàng rồi Đã giao hàng. Thống kê chỉ cộng tiền cây theo tháng giao thành công ở Việt Nam, không cộng phí giao. Khách vào Tra cứu đơn và cập nhật trạng thái.

## Quy cách cây và phí giao

- Mở **Sản phẩm → Sửa** hoặc **Thêm cây**. Nhập chiều cao từ đáy chậu đến ngọn và đường kính miệng chậu theo cm, tối đa một chữ số thập phân. Nhập chất liệu chậu. Nếu chưa đo, để trống, trang chi tiết sẽ hiện “Hỏi cửa hàng”.
- Trong **Nhận tiền và phí giao**, nhập phí khách trả cho mỗi đơn rồi lưu. Mặc định là 0 đồng. Đây là mức phí chung cho cả đơn, không phải báo giá tự động từ đơn vị vận chuyển.
- Khách thấy tiền cây, phí giao và tổng trước khi đặt. Nếu phí thay đổi khi giỏ đang mở, máy chủ từ chối lưu đơn và yêu cầu kiểm tra lại. Đơn đã lưu giữ nguyên quy cách, giá và phí.

## Cấu hình chuyển khoản

1. Mở [Quản trị → Nhận tiền và phí giao](http://127.0.0.1:3181/#/quan-tri/nhan-tien). Điền tên ngân hàng, số tài khoản, tên chủ tài khoản và điện thoại cửa hàng. Để nhận ảnh, thêm đường dẫn Zalo dạng `https://zalo.me/…`. Kiểm tra thông tin, chọn Cho phép khách chuyển khoản và lưu. Chỉ dùng thông tin được phép công khai. Không nhập mật khẩu hoặc mã OTP.
2. Khách mở lại giỏ, chọn chuyển khoản rồi đặt đơn. Trang kết quả hiển thị tài khoản, số tiền và mã GS- cần ghi khi chuyển. Khách chờ cửa hàng xác nhận còn hàng, chuyển tiền bên ngoài website rồi gọi hoặc mở Zalo để tự gửi ảnh. Không gửi mã tra cứu riêng.
3. Người bán kiểm tra tiền đã vào tài khoản, so khớp số tiền và mã đơn, chọn Xác nhận đã nhận tiền trong chi tiết đơn. Chỉ khi đó mới được chuyển đơn đã xác nhận sang Đang giao hàng. Ảnh chụp chỉ hỗ trợ tìm giao dịch.
4. Thay đổi hoặc tắt cấu hình chỉ áp dụng với đơn mới. COD luôn có sẵn. Đơn cũ chưa có mã tra cứu phải nhờ cửa hàng kiểm tra. Website chưa tự đối soát ngân hàng, giữ chỗ khi đặt hay hoàn tiền. Chạy một tiến trình máy chủ cho mỗi kho.

## Gửi và xử lý liên hệ

1. Mở [Liên hệ](http://127.0.0.1:3181/#/lien-he). Nhập họ tên, email và câu hỏi. Có thể bắt đầu từ trang chi tiết cây hoặc trang nhận đơn để điền trước tên cây hay mã đơn.
2. Sau khi gửi, sao chép mã riêng. Mã gần nhất được giữ trong tab hiện tại. Ai có mã có thể đọc nội dung và câu trả lời. Xóa mã khỏi tab nếu dùng máy chung. Không chia sẻ mã trên mạng.
3. Đăng nhập [Quản trị → Liên hệ](http://127.0.0.1:3181/#/quan-tri/lien-he). Dùng Làm mới nếu đang mở trang ở cửa sổ khác. Tìm theo tên, email, mã nội bộ của liên hệ hoặc nội dung. Gửi phản hồi để chuyển sang Đã xử lý. Có thể đánh dấu riêng, mở lại và cập nhật phản hồi. Trang chỉ giữ câu trả lời mới nhất.
4. Khách mở [Tra cứu phản hồi](http://127.0.0.1:3181/#/tra-cuu) và dùng mã riêng. Phản hồi xuất hiện trên website. Không tự gửi email. Mã LH trong hộp thư quản trị không dùng để tra cứu.

Máy chủ nhận POST /api/contacts, cho tra cứu bằng POST /api/contacts/lookup, trả hộp thư qua GET /api/admin/data và cập nhật qua PATCH /api/admin/contacts/:id. Mã tra cứu được tạo ngẫu nhiên, chỉ lưu bản băm ở máy chủ. Kho JSON cũ được mở nguyên trạng và thêm contacts khi ghi dữ liệu. Không đưa kho dữ liệu riêng lên Git.

## Dữ liệu và mã nguồn

| Đường dẫn | Nội dung |
|---|---|
| `src/main.jsx`, `src/catalog.jsx`, `src/cart.jsx`, `src/accounts.jsx` | React, điều hướng, tìm và lọc, chi tiết, giỏ, đặt hàng và tài khoản khách (`#/tai-khoan`). |
| `src/policies.jsx` | 7 trang chính sách riêng (`#/chinh-sach/...`) theo quy trình bán hàng & bảo vệ người tiêu dùng. |
| `src/orders.jsx` | Cấu hình nhận tiền, phương thức trả tiền, biên nhận và tra cứu đơn. |
| `src/contact.jsx` | Biểu mẫu, tra cứu phản hồi và hộp thư quản trị. |
| `src/admin.jsx`, `src/stats.jsx`, `src/summary.mjs` | Quản trị 3 vai trò (`customer`/`staff`/`admin`), coupon, vận đơn 3PL và thống kê 8 KPI thật. |
| `src/api.mjs`, `src/common.jsx`, `src/style.css` | Gửi yêu cầu API (hỗ trợ `VITE_API_URL`), thành phần dùng chung, Bootstrap, Flexbox, Grid, `@keyframes` và bố cục đa thiết bị. |
| `server/index.js`, `server/app.js`, `server/tmdt.js` | Máy chủ Express, CORS whitelist, tài khoản khách, coupon, sandbox thanh toán HMAC-SHA256/idempotency/timeout, mock API 3PL và tính 8 KPI. |
| `server/auth.js` | Phiên đăng nhập 30 phút không hoạt động, Argon2id, kiểm tra quyền và CSRF. |
| `server/store.js` | Đọc và ghi dữ liệu cục bộ hoặc MongoDB Atlas 8.0.40. |
| `data/products.json`, `public/images` | 10 cây khởi tạo và ảnh cây. |
| `scripts/backup-restore-drill.js` | Diễn tập sao lưu và khôi phục kèm kiểm tra SHA-256. |
| `docs/kiem-tra.js`, `tests/*.test.js` | Kiểm tra dữ liệu và 32 bài kiểm thử tự động (JSON / MongoDB). |

Khi chưa cấu hình MongoDB, dữ liệu lưu trong `.local/store.json`, được tạo một lần từ tệp mẫu. Thay đổi tệp mẫu không sửa đơn hoặc sản phẩm đã lưu. Sao lưu thư mục này khi máy chủ đã dừng. Không chia sẻ dữ liệu hoặc đưa lên Git. Giỏ hàng lưu ở trình duyệt. Phiên đăng nhập cục bộ kết thúc khi máy chủ khởi động lại.

Kiểm thử mặc định dùng thư mục JSON riêng (`npm.cmd test`, **32/32 bài đạt** trên nhánh `tmdt`, gồm 10 kịch bản nghiệm thu TMĐT, `W01–W03` và `POL01`). Quy trình **GitHub Actions CI** (`.github/workflows/ci.yml`) tự chạy `npm ci`, `npm test` và `npm run build` trên Node 22. Có thể diễn tập sao lưu/khôi phục bằng `node scripts/backup-restore-drill.js` (`ok: true`, `corruptionDetected: true`, `sha256Match: true`). Để lặp lại kiểm thử MongoDB cục bộ, cần máy chủ MongoDB thử trên `127.0.0.1:27193`, đặt `$env:GS_TEST_MONGO='1'` rồi chạy `npm.cmd test`. Xem [bảng kiểm](docs/kiem-thu.md).

Kho mã nguồn: `https://github.com/ybao2004/greenspace` (nhánh `tmdt`, cổng cục bộ `3181`, cookie `gs.tmdt.sid`). Bản thử nghiệm **Render Live** (kết nối **MongoDB Atlas 8.0.40**): `https://greenspace-1jeo.onrender.com/` — đã hợp nhất **PR #1** (`feat/chinh-sach-7-trang` → `4cdce34`, 7 trang chính sách riêng `#/chinh-sach/...`). Lưu ý trung thực: thanh toán điện tử hiện là sandbox mô phỏng HMAC-SHA256 cục bộ, vận chuyển là mock API 3PL (`GS3PL-...`), chưa nối đối tác merchant/3PL thật và chưa có dữ liệu khảo sát/dùng thử người thật. Cấu hình mẫu nằm trong `.env.example`, triển khai xem `Dockerfile` và `render.yaml`. Không đưa `.env` hoặc thông tin bí mật lên Git.
