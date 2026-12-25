# Nhật ký thực hành và kiểm chứng AI

## Buổi 1

- Yêu cầu ban đầu: “Tôi chọn A, website bán cây cảnh mini GreenSpace. Hãy bắt đầu hướng dẫn tôi làm từng bước, bám sát nội dung 4 bài giảng.”
- Công cụ: ChatGPT.
- Phần được hỗ trợ: tạo cấu trúc, viết trang chủ mẫu, CSS, đoạn xử lý ô chọn, hình SVG, dữ liệu, mã kiểm tra và hướng dẫn.
- Giới hạn: ba cây trên giao diện được viết trực tiếp trong HTML. Tên và giá trong dòng gợi ý nằm ở JavaScript. Chưa tự cập nhật từ JSON.
- Việc cần làm: đọc mã, chạy thử, tự sửa một chi tiết và ghi kết quả. Không ghi thay kết quả của người học.

| Thao tác | Dự kiến | Kết quả tôi quan sát |
|---|---|---|
| Mở trang | Có ba thẻ cây và ảnh | Đã chạy được website. |
| Chọn Bàn học | Trầu bà | Trầu bà, 65.000 đ / chậu. |
| Chọn Cạnh cửa sổ | Lưỡi hổ mini | |
| Chọn Ban công | Sen đá | |
| Đổi tiêu đề và tải lại | Tiêu đề mới hiện trên trang | |
| Bấm “Danh sách cây” trên thanh điều hướng | Liên kết vẫn dẫn đến mục có tiêu đề mới | |
| Đặt trùng mã, chạy kiểm tra | Có báo lỗi | |
| Sửa mã, chạy lại | Có 10 cây hợp lệ | |

- Tôi đã tự sửa:
- Phần AI gợi ý tôi giữ lại và lý do:
- Phần tôi thấy chưa phù hợp:
- Điều tôi giải thích được sau khi thử:
- Đường dẫn commit hoặc ảnh minh chứng:

### Buổi 1 (tiếp) · 25/12/2026 · Trợ lý kiểm tra bản sao

- Yêu cầu của sinh viên “Hãy sao chép toàn bộ nội dung sang thư mục làm việc hiện tại, đọc MO_TA_DU_AN.md và 4 file bài giảng để tiếp tục.”
- Trợ lý đã đối chiếu đường dẫn và nội dung các tệp, đọc tài liệu và cập nhật kế hoạch. Không sửa mã website.
- Chạy `npm.cmd test` trong `greenspace` cho kết quả “Dữ liệu hợp lệ: 10 cây.”
- Kiểm tra mã HTML thấy 3 `section`, 3 `article`. Các đường dẫn ảnh, CSS, JavaScript và liên kết trong trang đều có đích tương ứng.
- Mô phỏng sự kiện `change` bằng Node.js cho kết quả Bàn học → Trầu bà (65.000 đ), Cạnh cửa sổ → Lưỡi hổ mini (75.000 đ), Ban công → Sen đá (45.000 đ). Chọn lại “Chọn vị trí” thì dòng gợi ý trống.
- Lần kiểm tra này chưa thử giao diện trên trình duyệt. Sinh viên tự điền bảng phía trên khi thực hành.

### 25/12/2026 · Phạm vi quản trị

- Sinh viên muốn bổ sung quản trị viên và hỏi phần nào cần học thêm ngoài bốn bài giảng.
- Trợ lý đối chiếu nội dung bài giảng, đề xuất ưu tiên sản phẩm và đơn hàng, phân biệt thao tác dữ liệu với việc bảo vệ quyền truy cập.
- Sinh viên đã chốt F01–F18 và A01–A18. Chỉ mở rộng kiến thức ở phần đăng nhập và bảo mật cho một tài khoản quản trị.
- Trợ lý cập nhật mô tả, [kế hoạch 18 buổi](project-plan.md) và [bảng kiểm thử](kiem-thu.md), chạy lại `npm.cmd test` với 10 cây hợp lệ. Các ca thử quản trị là dự kiến. Chưa lập trình hoặc kiểm thử phần quản trị.

Không đưa mật khẩu, khóa API hoặc dữ liệu khách hàng thật vào nhật ký.
