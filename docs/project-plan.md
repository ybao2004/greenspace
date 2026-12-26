# Kế hoạch thực hiện GreenSpace

**Cập nhật 26/12/2026 · Đã có bản chạy cục bộ.** Sinh viên thực hiện cá nhân và đã thống nhất đẩy nhanh phần lập trình. Lịch 18 buổi bên dưới là kế hoạch ban đầu, giữ lại để tra nội dung bài giảng.

| Mốc | Tiến độ thực tế |
|---|---|
| 25/12 · Xây dựng | Đã có mã khách hàng, API, đăng nhập, quản trị, thống kê và các commit cục bộ. Chạy `npm.cmd run dev` trong thư mục greenspace. |
| 25/12 · Kiểm thử | Đã rà soát F01–F18 và A01–A18 qua trình duyệt và API. Đạt 13/13 nhóm tự động với JSON và 13/13 với MongoDB cục bộ. Xem [bảng kiểm](kiem-thu.md). |
| 25/12 · Sửa và thử lại | Đã sửa lỗi xóa cây và danh mục, cập nhật giỏ khi thay đổi giá, báo lỗi tại ô nhập, phiên quản trị và bố cục. Đã thử kho trống, hết hàng, lỗi lưu và tính doanh thu 155.000 đ. Bản chính dùng JSON. |
| 25/12 · Đề cương | Đã lập đề cương 4 chương trong `Web/Bao_cao/De_cuong_GreenSpace.docx` theo hai bài mẫu, bốn bài giảng và các chức năng đã kiểm tra. |
| 25/12 · Sơ đồ | Đã lưu 7 sơ đồ ở `Web/Bao_cao/So_do_Chuong_3`, có tệp draw.io 7 trang, bản riêng từng hình, PNG và bảng chú thích. |
| 25/12 · Ảnh Chương 4 | Đã chụp 15 ảnh cho Hình 4.1–4.8 và 19 ảnh bổ sung. Xem `Web/Bao_cao/Anh_Chuong_4/Danh_muc_anh.html`. |
| 25/12 · Báo cáo | Bản chỉnh sửa ở `Web/Bao_cao/Tieu_luan_GreenSpace_Hoan_chinh.docx` gồm 56 trang, 4 chương, 7 sơ đồ, 34 ảnh giao diện và 2 phụ lục. Đã kiểm tra mục lục, danh mục và 11 nguồn kỹ thuật công khai trong Word. Sinh viên tự điền thông tin trên bìa. |
| 25/12 · Đối chiếu bố cục | Đã xem ba mẫu và đề xuất giữ ba phần nghiên cứu độc lập trước Chương 1. Bản Word 56 trang chưa thay đổi. |
| 25/12 · Chữ tiếng Việt và giao diện | Đã sửa dấu ở tiêu đề bằng phông Be Vietnam Pro có sẵn trong dự án. Kiểm tra 10 chiều rộng trình duyệt. Đã nhúng lại đủ ảnh vào `Web/Bao_cao/Tieu_luan_GreenSpace_Giao_dien_moi.docx`, giữ bố cục hiện tại. |
| 25/12 · Chân trang và yêu cầu học phần | Đã thêm hướng dẫn đặt hàng, kiểm tra liên kết, nhúng lại ảnh vào `Web/Bao_cao/Tieu_luan_GreenSpace_Cua_hang.docx`. Xem [đối chiếu bốn bài giảng](doi-chieu-bai-giang.md). |
| 25/12 · Cửa hàng và hộp thư | Giữ ảnh cây, bỏ thông tin cửa hàng giả, chỉnh giao diện khách và quản trị. Mở rộng F18 và thêm hộp thư quản trị với phản hồi tra cứu bằng mã riêng. Đã thử LH01–LH05, tổng 18/18 nhóm trên JSON. Đã lưu 40 ảnh. Cần đồng bộ sơ đồ, phụ lục và báo cáo ở buổi viết bài. |
| 25/12 · Hoàn thiện tiểu luận | Đã cập nhật bảy sơ đồ tại `Web/Bao_cao/So_do_Chuong_3_Lien_he` và nhúng đủ 40 ảnh giao diện, 7 sơ đồ trong `Web/Bao_cao/Tieu_luan_GreenSpace_Hoan_thien.docx`. Word có 66 trang. Phần liên hệ ở mục 4.5 và Phụ lục A.7. Còn thông tin sinh viên do người học tự điền. |
| 25/12 · Rà soát bản Word | Dùng Web/Bao_cao/Tieu_luan_GreenSpace_Ra_soat.docx, 55 trang. Đã đối chiếu nội dung với mã nguồn a7f3ee2, sửa sơ đồ 3.4 và 3.6, chụp lại hình 4.9 và kiểm tra 77 mục chỉ trang. Giữ 7 sơ đồ và 20 ảnh Chương 4 trong Word. Đã tách MC01–MC20 sang Web/Minh_chung/Anh_thuc_hien_GreenSpace. |
| 26/12 · Liên hệ và báo cáo | LH01–LH05 đạt trên cả hai kho. Tổng số nhóm đạt là 18/18 trên MongoDB cục bộ và 18/18 trên JSON. Đã thử gửi và tra cứu trên Chrome. Bản Web/Bao_cao/Tieu_luan_GreenSpace_26_12_2026.docx có 47 trang, kết thúc ở Tài liệu tham khảo. Bảng kiểm và ảnh minh chứng lưu riêng. |
| Triển khai sau | Chưa đẩy GitHub. Khi có tài khoản và cấu hình, kiểm tra MongoDB Atlas, dịch vụ web và các ca thử trực tuyến. Không ghi các mục này đã hoàn thành. |

Dùng [bảng kiểm thử](kiem-thu.md) để tra mã chức năng và điền kết quả. Ghi lỗi, cách sửa và phần tự làm trong [nhật ký](nhat-ky.md). Các kết quả dưới đây là mục tiêu cho từng buổi.

## Tuần 1 · Trang bán cây

| Buổi | Việc thực hiện | Điều kiện hoàn thành và minh chứng |
|---|---|---|
| 1 · Khởi tạo | Kiểm tra bản mẫu, bổ sung người thực hiện trong README, kiểm tra dữ liệu và tệp đưa vào Git. Tạo commit đầu, kết nối GitHub theo [hướng dẫn Git](git.md), bổ sung URL. | Đã thử Bàn học. Còn thử Cạnh cửa sổ, Ban công và bỏ chọn. Lưu ảnh trang chạy, kết quả kiểm tra 10 cây, URL kho và lịch sử commit. |
| 2 · Dữ liệu và yêu cầu | Rà 36 chức năng. Vẽ sơ đồ hai tác nhân, luồng đặt và xử lý đơn, quan hệ giữa bốn collection. Bổ sung đường dẫn ảnh, cách chăm sóc, số tồn, trạng thái hiển thị cho 10 cây và cập nhật kiểm tra dữ liệu. | Mỗi cây có mã riêng, ảnh mở được, danh mục hợp lệ, giá dương và số tồn nguyên không âm. Lưu sơ đồ và đề cương báo cáo trong `Web/Bao_cao`. |
| 3 · HTML5 | Dựng trang chủ, danh sách, chi tiết, giới thiệu, liên hệ. Dùng chung menu. Phụ trách F01–F03, F17–F18 ở mức bố cục. | Đi từ trang chủ tới chi tiết rồi quay lại được. Từng trang có tiêu đề, mô tả, cấp tiêu đề đúng và văn bản thay thế cho ảnh. |
| 4 · CSS3 | Dùng Flexbox cho menu, Grid cho thẻ cây. Chuyển định dạng `#goi-y` sang class, giữ `id` cho JavaScript. Kiểm tra bằng phím Tab. | Thử 5 trang ở 320, 768 và 1280 px. Không tràn ngang, thấy vị trí con trỏ bàn phím. Lưu ảnh ở ba cỡ màn hình. |
| 5 · JavaScript và Fetch | Đọc JSON qua máy chủ web cục bộ. Hoàn thiện F01–F10, gồm tìm, lọc, sắp xếp, gợi ý, chăm sóc và cây liên quan. | Hiện đủ 10 cây mẫu đang bán. Thử bộ lọc có kết quả, rỗng và lỗi tải. Gợi ý lấy từ dữ liệu chung. Lưu kết quả F01–F10. |
| 6 · React và Bootstrap | Chuyển các trang đã có thành thành phần React dùng chung. Tách menu, thẻ cây, bộ lọc, chi tiết. Dùng Bootstrap cho biểu mẫu và bố cục phù hợp. | Chạy lại F01–F10 và F17–F18. Liên kết, bộ lọc và bố cục còn hoạt động sau khi chuyển. Kiểm tra bản dựng. |

## Tuần 2 · Đặt hàng và bảo vệ trang quản trị

| Buổi | Việc thực hiện | Điều kiện hoàn thành và minh chứng |
|---|---|---|
| 7 · Giỏ hàng | Làm F11–F15. Thêm, sửa, xóa cây, tính tổng và nhập thông tin nhận hàng COD. Chuẩn bị dữ liệu gửi máy chủ. | Hai Sen đá và một Trầu bà có tổng 155.000 đ. Thử giỏ rỗng, số lượng sai và thiếu địa chỉ. Chỉ hiện xác nhận thành công khi máy chủ đã lưu đơn ở buổi 9. |
| 8 · API sản phẩm | Tạo máy chủ Express, kết nối MongoDB Atlas, nhập dữ liệu mẫu. Làm B01–B02. Chuyển React từ tệp JSON sang `GET /api/products` và `GET /api/products/:id`. | Tên, giá và danh mục trên web khớp dữ liệu lưu. Cây ẩn không xuất hiện ở danh sách hoặc chi tiết công khai. Mã không tồn tại trả 404. |
| 9 · Lưu đơn | Làm B03–B06 và F16 qua `POST /api/orders`. Kiểm tra dữ liệu, tính lại giá, lưu đơn chờ xác nhận, trả mã đơn. | Đặt một đơn hợp lệ, đối chiếu mã với MongoDB. Thử giá sai, cây hết hàng và số lượng âm. Đơn bị từ chối không tạo bản ghi. Lưu ảnh xác nhận và bản ghi mẫu. |
| 10 · Đăng nhập | Làm A01–A02. Tạo sẵn một quản trị viên, băm mật khẩu, tạo và hủy phiên. Kiểm tra quyền trên máy chủ, chống giả mạo yêu cầu ghi dữ liệu. | Thử đúng và sai mật khẩu, tải lại, đăng xuất, hết phiên. Kiểm tra S01–S03 trên API quản trị mẫu rồi lặp lại khi có đủ API. |
| 11 · Danh mục và danh sách | Làm A04, A09, A11. Dựng trang quản trị, bảng cây, tìm và lọc. Thêm, đổi tên và xóa danh mục trống. | Danh mục đổi tên hiển thị đúng ở phía khách. Không xóa được danh mục còn cây. Khách không xem được thông tin quản trị. |
| 12 · Sản phẩm và tồn kho | Làm A05–A08, A10. Tạo, sửa, xóa cây thử, ẩn hoặc hiện cây đã bán, nhập số lượng tồn thủ công. | Sửa giá Trầu bà rồi đối chiếu đơn cũ. Giá cũ vẫn đúng. Cây ẩn hoặc hết hàng không đặt được. Thử lại F02, F03, F08, F10. |

## Tuần 3 · Xử lý đơn, triển khai và báo cáo

| Buổi | Việc thực hiện | Điều kiện hoàn thành và minh chứng |
|---|---|---|
| 13 · Đơn hàng | Làm A12–A15. Xem và lọc đơn, mở chi tiết, xác nhận, chuyển sang đang giao, đã giao hoặc hủy khi còn chờ. | Thử một đơn đi hết quy trình và một đơn hủy. Máy chủ từ chối chuyển sai thứ tự. Lưu ảnh từng kết quả, cập nhật sơ đồ hoạt động. |
| 14 · Tổng quan | Làm A03, A16–A18. Tổng hợp số đơn, số cây, doanh thu từng tháng, cây bán chạy, cây sắp hết. Dùng thẻ, bảng và biểu đồ CSS. | Dùng bộ đơn thử trong bảng kiểm. Đối chiếu tiền và số chậu bằng phép tính tay. Tháng trống hiển thị 0. |
| 15 · Kiểm thử tổng hợp | Chạy đủ F01–F18, A01–A18, B01–B06, S01–S03. Thử khách và quản trị ở hai cửa sổ riêng. Kiểm tra lại màn hình nhỏ và bàn phím. | Ghi kết quả, lỗi, cách sửa và lần thử lại. Ưu tiên lỗi sai tiền, mất đơn, lộ thông tin hoặc truy cập trái quyền trước khi triển khai. |
| 16 · Bản trực tuyến | Đưa React lên Vercel, Express lên Render, kết nối Atlas. Khai báo biến môi trường, cấu hình địa chỉ API, cookie và nguồn truy cập. Thiết lập GitHub Actions kiểm tra bản dựng. | Kiểm tra S01–S03 và T01–T02 trên bản trực tuyến. Thử tải lại sau đăng nhập, đặt đơn, xử lý, xem doanh thu và đăng xuất. Lưu URL, ảnh và kết quả bản dựng. |
| 17 · Báo cáo | Ghép phần tổng quan, công nghệ, yêu cầu, sơ đồ, triển khai và kiểm thử đã ghi từng tuần. Viết kết quả, hạn chế, hướng phát triển và tài liệu tham khảo. | Mỗi chức năng ghi là đã làm có kết quả đối chiếu. Chú thích ảnh, đánh số bảng và cập nhật mục lục. Nêu rõ phần bảo mật tự học và việc sử dụng AI. |
| 18 · Kiểm tra trước khi nộp | Chạy lại theo README từ bản sao sạch, hoàn thiện báo cáo và slide. Tập trình bày từ chọn cây đến xử lý đơn, giải thích cách tính tiền và kiểm tra quyền. | Có mã nguồn, URL kho và demo, báo cáo, slide, minh chứng, nhật ký. Kiểm tra liên kết và loại dữ liệu riêng tư trước khi đóng gói. |

## Phần tự học được phép

- Tạo sẵn một tài khoản. Chỉ lưu giá trị băm Argon2id của mật khẩu. [OWASP về lưu mật khẩu](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).
- Dùng `express-session`, lưu phiên phía máy chủ. Chọn nơi lưu phiên phù hợp với MongoDB khi triển khai. Phần lưu phiên là dữ liệu kỹ thuật, tách khỏi năm nhóm dữ liệu của ứng dụng. Dùng cookie HttpOnly, Secure trên HTTPS và kiểm tra chính sách SameSite trên bản trực tuyến. [Tài liệu Express](https://expressjs.com/en/resources/middleware/session/).
- Kiểm tra quyền trên từng API quản trị và xác minh mã chống giả mạo (CSRF) cho thao tác thay đổi dữ liệu bằng phiên đăng nhập. [OWASP về phân quyền](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [OWASP về CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).
- Không đưa mật khẩu, khóa phiên, chuỗi kết nối, tệp `.env` hoặc dữ liệu khách hàng thật vào Git, báo cáo hay ảnh. Nếu kiểm tra quyền chưa đạt, giữ phần quản trị trên máy cá nhân để sửa.

## Tra cứu bài giảng

| Buổi | Phần đọc |
|---|---|
| 1–2 | Chương 1, tr. 12–18, 21–28. Công cụ, Git, cấu trúc, dữ liệu và nhật ký AI. |
| 3–4 | HTML5, tr. 9, 17, 29, 31–36. CSS3, tr. 27–35, 45–49. |
| 5–7 | Chương 3, tr. 10–28, 31–43. JavaScript, biểu mẫu, Fetch, Bootstrap và React. |
| 8–14 | Chương 3, tr. 10, 47–55. Xử lý mảng, Express, middleware, CRUD và MongoDB. Buổi 10 dùng thêm các nguồn bảo mật nêu trên. |
| 15–18 | Chương 3, tr. 56–70. Triển khai, kiểm thử, ghi nhận AI và bài tập tổng hợp. |

## Cuối mỗi buổi

1. Ghi phần đã chạy thử, lỗi còn tồn tại và mã minh chứng trong [bảng kiểm](kiem-thu.md). Lưu ảnh trong `Web/Minh_chung`, ví dụ `B09-F16-dat-hang.png`.
2. Ghi rõ phần sinh viên tự làm và phần được hỗ trợ trong [nhật ký](nhat-ky.md). Lưu phiên bản theo công việc thực tế.
3. Cập nhật trạng thái buổi, việc tiếp theo và `Web/MO_TA_DU_AN_GreenSpace.md`. Chỉ ghi hoàn thành khi đã kiểm tra.
