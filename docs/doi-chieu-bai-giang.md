# GreenSpace và bốn bài giảng · Cập nhật tối 26/12/2026

> **Cập nhật 26/12/2026 (`main`, `8318e43`):** Đã đẩy mã nguồn lên GitHub (`https://github.com/ybao2004/greenspace`), có **GitHub Actions CI tích xanh** (`.github/workflows/ci.yml`), đạt **30/30 bài kiểm thử tự động** (`W01–W03`: validation, tài khoản khách `#/tai-khoan` trả `409` khi trùng email & chống BOLA, CORS whitelist), bổ sung `@keyframes gsFadeUp`, tương thích **MongoDB Atlas 8.0.40** và diễn tập sao lưu/khôi phục SHA-256. Nhánh `tmdt` đã hợp nhất **PR #1** (`4cdce34`, 7 trang chính sách `#/chinh-sach/...`, `32/32` test) và chạy live tại `https://greenspace-1jeo.onrender.com/`. Các bảng bên dưới giữ nguyên bối cảnh rà soát ban đầu ngày 25/12/2026 để tiện đối chiếu tiến độ.

GreenSpace đã có luồng đặt hàng chạy trên máy. Số trang dưới đây tính theo bốn tệp PDF bài giảng. Các ví dụ về đặc sản được áp dụng cho cây cảnh mini.

## Bài tập tổng hợp cuối Chương 3

| Nội dung | Kết quả thực tế | Nơi kiểm tra |
|---|---|---|
| React hiển thị cây, tìm, lọc, xem chi tiết và quản lý giỏ | Đã chạy. Có thêm lọc theo giá, gợi ý theo vị trí, hướng dẫn chăm sóc và đặt hàng COD. | [Danh sách và chi tiết](../src/catalog.jsx), [giỏ hàng](../src/cart.jsx) |
| Express cung cấp dữ liệu và tiếp nhận đơn | Có GET /api/products, GET /api/products/:id và POST /api/orders. Kiểm tra dữ liệu người nhận, giá và tồn kho trên máy chủ. | [API](../server/app.js), [kiểm thử](../tests/shop.test.js) |
| Atlas lưu sản phẩm và đơn | Chưa kết nối Atlas. Bản chính lưu JSON. Đã thử MongoDB cục bộ riêng, đạt 13/13 nhóm thử. | [Lớp lưu dữ liệu](../server/store.js), [cách cấu hình](../README.md) |
| Đưa giao diện và API lên mạng | Chưa triển khai. Hiện dùng chung máy chủ, gọi theo đường dẫn /api. Khi tách dịch vụ cần cấu hình URL API, quyền truy cập giữa hai nguồn và kiểm tra phiên đăng nhập. | [Cách gọi API](../src/api.mjs), [ca T01](kiem-thu.md) |
| Hồ sơ nộp | Có README, ảnh chụp, lịch sử Git cục bộ và ghi chú sửa lỗi. Thiếu liên kết GitHub và demo trực tuyến. | [README](../README.md), [bảng kiểm](kiem-thu.md), thư mục Web/Minh_chung |

## Các bài thực hành liên quan

| Bài và trang | Đã áp dụng | Phần còn lại hoặc khác với bài thực hành |
|---|---|---|
| Chương 1, tr. 23, 27–28 | [10 cây, 3 danh mục](../data/products.json), [kế hoạch](project-plan.md), Git, README. | Chưa đẩy lên GitHub, chưa có ảnh kho trực tuyến và lịch sử trên GitHub. Bổ sung tên tác giả và đường dẫn kho vào README khi có thông tin. |
| HTML5, tr. 20–21, 28–31 | Trang chủ có header, nav, main, 3 section, 4 article có ảnh và alt, footer. Có tiêu đề, mô tả riêng, nhãn biểu mẫu và điều hướng bằng bàn phím. | Đã thử 8 liên kết chân trang bằng Enter. Sinh viên cần tự đối chiếu danh sách kiểm tra nếu nộp riêng bài thực hành. |
| HTML5, tr. 33, 36 | Có 5 màn hình tương ứng với trang chủ, danh sách, chi tiết, giới thiệu và liên hệ. | [React](../src/main.jsx) hiển thị trong một tệp HTML. Bài nhóm yêu cầu năm tệp HTML, nhánh riêng và Pull Request. Chưa có minh chứng nhóm trong đề tài cá nhân. |
| CSS3, tr. 37, 45–46, 49 | [CSS](../src/style.css) dùng biến, Flexbox, Grid, trạng thái rê chuột, tiêu điểm và vô hiệu hóa. Có giảm chuyển động. Đã thử 320, 768 và 1280 px. | Chân trang dùng bố cục màn hình nhỏ làm gốc. Nhiều phần cũ vẫn thu nhỏ từ giao diện máy tính. Bài tập bố trí 12 sản phẩm ở tr. 37 là bài luyện riêng. |
| Chương 3, tr. 19, 28, 34, 43, 55 | JavaScript, Fetch, trạng thái tải, rỗng và lỗi, Bootstrap, React, Express. | Bản hiện tại dùng React và API. Bài tập JavaScript thuần là bước thực hành trước đó. Còn phần ghi dữ liệu lên Atlas. |
| Chương 3, tr. 64 | Chạy được lệnh build trên máy. | Chưa có GitHub Actions tự kiểm tra build. Bài thực hành yêu cầu hosting tĩnh, dịch vụ API, biến môi trường và liên kết demo. |
| Chương 1, tr. 28, HTML5, tr. 36, CSS3, tr. 48–49 | [Nhật ký](nhat-ky.md) ghi yêu cầu, hỗ trợ và kết quả kiểm chứng. | Phần sinh viên tự sửa, tự đánh giá và rút kinh nghiệm cần phản ánh đúng việc đã làm. |

## Phần mở rộng đã thực hiện

- Đã áp dụng tình huống gửi liên hệ ở Chương 1 tr. 2 và biểu mẫu HTML5 tr. 13. [Khách gửi câu hỏi, quản trị viên đọc và trả lời, khách tra cứu bằng mã riêng](../src/contact.jsx). Xem các ca LH01–LH05. Bài tổng hợp tr. 70 không yêu cầu gửi email tự động.
- Đăng nhập quản trị, quản lý cây, danh mục, cập nhật trạng thái đơn và thống kê doanh thu đã vượt mức chức năng tối thiểu của bài tổng hợp. Chưa cần thêm thanh toán trực tuyến, tài khoản khách hàng hay trò chuyện để đáp ứng danh sách ở tr. 70.
- [36 chức năng ban đầu, liên hệ và phần mở rộng đơn hàng](kiem-thu.md) là phạm vi đã thống nhất cho GreenSpace. Kết quả kiểm thử trên máy không thể dùng để kết luận đạt toàn bộ tiêu chí học phần.

Phần mở rộng dùng biểu mẫu React, Fetch, Express, tệp JSON hoặc MongoDB. Thông báo dùng bộ hẹn giờ JavaScript. Liên kết điện thoại và Zalo mở ứng dụng bên ngoài. Băm mã tra cứu thuộc phần bảo mật. Không dùng dịch vụ thanh toán bên thứ ba. Các ca kiểm tra là DH01–DH04.
