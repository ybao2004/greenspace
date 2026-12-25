# GreenSpace

Đề tài cá nhân môn Lập trình Web. Website giới thiệu và bán cây cảnh mini.

- Người thực hiện — điền họ tên của bạn trước khi nộp.
- Kho GitHub — chưa tạo. Điền URL sau khi đưa mã lên GitHub.
- Bản hiện tại — trang chủ tĩnh, ba thẻ cây và gợi ý theo vị trí. Chưa nhận đơn hàng.
- Công nghệ đang dùng — HTML5, CSS và JavaScript. Node.js chạy bài kiểm tra JSON.
- Giá, xuất xứ và vị trí đặt là dữ liệu minh họa. Hình cây là minh họa SVG do trợ lý tạo.

## Bài 1. Mở và đọc dự án

1. Mở VS Code, chọn File > Open Folder, chọn thư mục có tệp index.html.
2. Chọn Terminal > New Terminal. Trong PowerShell, chạy `Get-Location` và `Get-ChildItem`. Kiểm tra có index.html và package.json.
3. Chạy `Start-Process .\index.html` để mở trang bằng trình duyệt mặc định. Bản đầu chưa cần cài thư viện.
4. Bấm “Chọn vị trí”, chọn “Bàn học”. Trang phải hiện tên Trầu bà và giá 65.000 đ. Chọn lại “Chọn vị trí” thì dòng gợi ý biến mất.
5. Chạy `npm.cmd test` trong Terminal. Kết quả mong đợi là “Dữ liệu hợp lệ: 10 cây.” Lệnh này chỉ kiểm tra data/products.json.

## Mỗi tệp làm gì?

| Tệp | Vai trò |
|---|---|
| index.html | Nội dung và cấu trúc trang. Tìm thẻ h1 và ba thẻ article. |
| css/style.css | Màu, kích thước, bố cục theo chiều rộng màn hình. |
| js/main.js | Đọc lựa chọn của người xem và thay đổi dòng gợi ý. |
| data/products.json | Danh sách 10 cây dùng cho phần tải dữ liệu ở mục 3.2. |
| assets/images/ | Logo và hình minh họa. |
| package.json | Khai báo tên dự án và lệnh kiểm tra dữ liệu. |
| docs/kiem-tra.js | Kiểm tra số lượng, mã, giá và các trường dữ liệu. |
| docs/project-plan.md | Kế hoạch từng buổi. |
| docs/nhat-ky.md | Phần AI hỗ trợ và chỗ ghi kết quả tự kiểm tra. |
| docs/git.md | Cách lưu phiên bản cục bộ và đưa lên GitHub. |

## Bài tự làm

1. Trong index.html, đổi `<h2>Danh sách cây</h2>` thành `<h2>Ba loại cây để bàn</h2>`. Giữ nguyên id của section. Nhấn Ctrl + S rồi tải lại trang bằng Ctrl + R.
2. Mở css/style.css. Thử đổi màu `--xanh` từ `#234f3d` sang `#18416a`. Xem phần nào đổi màu rồi chọn màu bạn muốn giữ.
3. Mở js/main.js, tìm nhánh `viTri.value === "ban"`. So sánh với `value="ban"` của option trong HTML. Dự đoán dòng nào xuất hiện trước khi thử.
4. Trong data/products.json, thử đổi id của cây thứ hai thành 1. Lưu và chạy lại `npm.cmd test`. Khi thấy lỗi trùng mã, sửa lại thành 2, lưu và chạy lại.
5. Ghi kết quả thật vào docs/nhat-ky.md. Chỉ lưu phiên bản khi đã sửa lại dữ liệu.

## Tự giải thích

Vì sao trang có 3 cây trong khi JSON có 10 cây? Phiên bản này dùng ba thẻ article trong index.html. JavaScript mới xử lý ô chọn vị trí. Đến mục 3.2, ứng dụng sẽ dùng fetch để đọc JSON qua máy chủ web và tạo danh sách từ dữ liệu.

Lúc mở trực tiếp tệp HTML, trình duyệt đọc tệp trên máy. Khi học API, trình duyệt sẽ gửi yêu cầu HTTP cho máy chủ và nhận phản hồi.
