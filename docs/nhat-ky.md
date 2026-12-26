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
- Trợ lý cập nhật mô tả, [kế hoạch 18 buổi](project-plan.md) và [bảng kiểm thử](kiem-thu.md), chạy lại `npm.cmd test` với 10 cây hợp lệ. Các ca thử quản trị là dự kiến. Tại thời điểm chốt phạm vi, phần quản trị chưa được lập trình.

Không đưa mật khẩu, khóa API hoặc dữ liệu khách hàng thật vào nhật ký.

### 25/12/2026 · Lập trình và kiểm tra bản cục bộ

- Sinh viên chốt làm website trước, báo cáo ngày hôm sau và chỉ chạy trên máy ở giai đoạn này.
- Codex triển khai React, Bootstrap, Express, lưu đơn, quản trị, đăng nhập và bảo mật. Tạo [ảnh minh họa bằng ImageGen](hinh-anh.md). Dùng JSON trên máy khi chưa cấu hình Atlas.
- Trợ lý đã chạy lệnh dựng, kiểm thử tự động và thử trên trình duyệt với dữ liệu riêng. Đã sửa logo xuống dòng ở 320 px và ảnh bìa gây tràn ngang ở cỡ máy tính bảng. Đơn và tài khoản thử được tạo trên bản tách biệt.
- Sinh viên chưa xác nhận kết quả bản mới. Các mục sinh viên tự làm ở trên được giữ nguyên. Khi viết báo cáo, phân biệt những quan sát của sinh viên với kiểm tra của trợ lý.

### 25/12/2026 · Kiểm tra lại toàn bộ bản chạy trên máy

- Theo yêu cầu của sinh viên, Codex đối chiếu 18 chức năng khách và 18 chức năng quản trị với [bảng kiểm](kiem-thu.md). Thử giao diện ở 320, 768 và 1280 px, thao tác bàn phím và hai cửa sổ cùng lúc.
- Phát hiện lỗi giao diện không xóa được cây, danh mục dù kiểm thử API đạt. Sửa cách tạo yêu cầu, kiểm tra trường hợp cho phép và bị chặn. Sửa bộ lọc giá, giỏ, phiên, bố cục và cách nạp dữ liệu mẫu. Commit mã nguồn `aad567a`.
- Dựng thành công. Cả JSON và MongoDB cục bộ đều đạt 13/13 nhóm tự động. Thử lỗi đọc, lỗi ghi, giỏ có thay đổi giá và cây hết hàng. Dữ liệu và tài khoản thử được tách riêng. Đã dừng MongoDB thử, bản chính chạy JSON ở cổng 3180.
- Nhật ký trình duyệt và hai kết quả tự động lưu trong thư mục Minh_chung của Web. Sinh viên chưa tự xác nhận lượt kiểm tra này. Chưa dùng Atlas, chưa triển khai trực tuyến.

### 25/12/2026 · Lập đề cương tiểu luận cá nhân

- Sinh viên yêu cầu đọc lại hai báo cáo mẫu và bốn bài giảng, lập đề cương dựa trên các chức năng đã hoàn thiện.
- Codex tham khảo cách trình bày sơ đồ và đánh giá của nhóm 10, cách đặc tả yêu cầu và kiểm thử của SportHub. Đã đối chiếu với mã nguồn, bảng kiểm và nhật ký, lập đề cương Word tại `Web/Bao_cao/De_cuong_GreenSpace.docx`.
- Đề cương đề xuất bốn chương. Các sơ đồ và ảnh chụp là nội dung cần bổ sung khi viết bài. Chỉ ghi phần sinh viên tự thực hiện khi có kết quả do sinh viên xác nhận.

### 25/12/2026 · Vẽ sơ đồ Chương 3

- Theo yêu cầu của sinh viên, Codex tạo 7 sơ đồ draw.io cho các mục 3.1, 3.2, 3.3, 3.4 và 3.6. Đối chiếu nội dung với đề cương, mã nguồn và bảng chức năng F01–F18, A01–A18.
- Đã xuất PNG bằng draw.io Desktop, kiểm tra từng ảnh và đối chiếu dữ liệu nhúng với bản vẽ. Bản gộp và bản riêng lưu ở `Web/Bao_cao/So_do_Chuong_3`.
- Hình 3.7 mô tả bố cục ở 1280 px và 320 px. Mã đơn dùng minh họa. Khi viết Chương 4 cần bổ sung ảnh chụp thực tế trên dữ liệu thử.

### 25/12/2026 · Ảnh giao diện Chương 4

- Theo đề cương, Codex chụp 15 ảnh chính cho Hình 4.1–4.8, 13 ảnh bổ sung và 6 ảnh ở hai chiều rộng 320, 768 px. Lưu ảnh và chú thích tại `Web/Bao_cao/Anh_Chuong_4`. Khung chính rộng 1280 px. Ảnh gốc có thể hẹp hơn do thanh cuộn.
- Bản thử chạy từ mã GreenSpace trên máy với kho JSON tách riêng. Đơn GS-EE47229CB7CE gồm 2 Sen đá và 1 Trầu bà. Sau khi đổi giá Trầu bà lên 70.000 đ và nhập tồn thủ công 7 chậu, đơn vẫn lưu giá cũ 65.000 đ. Doanh thu chuyển từ 0 đ sang 155.000 đ khi đánh dấu đã giao.
- Đã đăng xuất, dừng máy chủ thử, dọn dữ liệu thử và kiểm tra tệp dữ liệu chính không đổi. Thông tin người nhận là giả. Ảnh do Codex chụp, sinh viên tự bổ sung nhận xét khi viết báo cáo.

### 25/12/2026 · Soạn báo cáo Word GreenSpace

- Codex soạn `Web/Bao_cao/Tieu_luan_GreenSpace.docx` theo đề cương, tham khảo hai tiểu luận mẫu và bốn bài giảng. Nội dung đối chiếu với mã nguồn và các kết quả thử đã lưu. Đơn minh họa GS-EE47229CB7CE vẫn có giá trị 155.000 đ sau khi sửa giá bán.
- Kiểm tra 57 trang trong Microsoft Word. Đã đối chiếu 37 đề mục trong mục lục cùng số trang của 41 hình và 11 bảng trong các danh mục. Bảy sơ đồ và 34 ảnh giao diện nhúng trong Word trùng tệp gốc. Phụ lục A có đủ 47 mã trong bảng kiểm. T01 chưa thực hiện.
- Sinh viên chọn tự điền họ tên, mã số, lớp và giảng viên. Phụ lục C chỉ ghi thao tác cá nhân đã xác nhận ở bản đầu. Buổi này không thay đổi mã website hoặc dữ liệu cửa hàng.

### 25/12/2026 · Chỉnh sửa bản Word

- Theo yêu cầu, Codex lưu bản 56 trang tại `Web/Bao_cao/Tieu_luan_GreenSpace_Ban_chinh_sua.docx`. Đã bỏ nội dung về công cụ AI, Phụ lục C, đầu trang và chân trang. Giữ bản gốc và nhật ký thực hành riêng.
- Đã kiểm tra 36 đề mục trong mục lục, 41 hình, 10 bảng có đánh số và 47 dòng kiểm thử. Giữ nguyên kết quả sinh viên tự chọn Bàn học ở bản đầu. Không thay đổi mã hoặc dữ liệu website.

### 25/12/2026 · Rà soát trích dẫn trong báo cáo

- Đã lưu bản mới tại `Web/Bao_cao/Tieu_luan_GreenSpace_Hoan_chinh.docx`. Codex chỉnh lời cảm ơn, phương pháp, phần lý thuyết, Bảng 1.1 và danh mục tham khảo theo yêu cầu của sinh viên. Các trích dẫn dùng 11 nguồn kỹ thuật công khai.
- Kiểm tra 56 trang trong Word, đối chiếu số mục, liên kết, 41 hình và 47 trường hợp kiểm thử. Giữ các bản trước riêng, không sửa mã website.

### 25/12/2026 · Đối chiếu bố cục ba bài mẫu

- Đã lưu bản sao tài liệu của học phần khác trong Web/Tai_lieu/Bao_cao_mau. Codex đối chiếu trang bìa, lời cảm ơn, phần mở đầu và các mục lớn.
- Đề xuất đưa lý do chọn đề tài và mục tiêu vào Đặt vấn đề. Tách Cơ sở lý luận và Nội dung và phương pháp nghiên cứu theo yêu cầu của sinh viên. Chưa sửa báo cáo Word hay mã website.

### 25/12/2026 · Hiển thị tiếng Việt và ảnh minh chứng

- Sinh viên phát hiện dấu sắc tách khỏi chữ “ấ” ở trang danh sách. Mã nguồn lưu đúng ký tự. Codex đổi phông giao diện sang Be Vietnam Pro và giữ kiểu chữ riêng của logo. Tệp WOFF2 lấy từ @fontsource/be-vietnam-pro 6.0.0 và lưu cùng giấy phép SIL OFL 1.1 tại public/fonts. Không cần tải phông từ mạng khi mở website.
- Điều chỉnh cỡ chữ, nhãn lọc, cách xếp ô giá và hàng giá trên thẻ cây. Kiểm tra Chrome ở 320, 390, 480, 650, 721, 768, 941, 1024, 1101 và 1280 px trên 8 trang. Không thấy tràn ngang. Kiểm tra tiêu đề dùng Be Vietnam Pro SemiBold. Lọc Xương rồng 50.000–55.000 đ được hai cây. Thử khoảng giá sai, xóa lọc, tìm “trau”, đặt COD, cập nhật giá và xử lý đơn. Bộ kiểm thử JSON đạt 13/13.
- Đã chụp 34 ảnh với kho thử tách riêng trên cổng 3184. Đơn thử GS-72498D87B181 giữ giá cũ, tổng 155.000 đ. Sau khi chụp, đã đăng xuất và dừng máy chủ thử. Đối chiếu tệp dữ liệu chính không đổi. Ảnh mới lưu trong Web/Bao_cao/Anh_GreenSpace_moi. Bản Word 56 trang nhúng 34 ảnh giao diện, 7 sơ đồ và logo trường. Giữ bố cục chương hiện có và giữ riêng bản cũ.

### 25/12/2026 · Chân trang và đối chiếu chức năng

- Sinh viên đề nghị thay dòng “Website thực hành · Dữ liệu mẫu” và kiểm tra website còn thiếu gì theo bốn bài giảng.
- Codex sắp xếp lại chân trang, thêm hướng dẫn đặt hàng, sửa thứ bậc tiêu đề và mô tả trang. Vẫn giữ lưu ý về giao dịch mô phỏng trong phần đặt hàng. Kiểm tra 12 chiều rộng, 8 liên kết bằng Enter và chạy lại 13/13 nhóm kiểm thử JSON.
- Đã chụp lại 34 ảnh với kho thử riêng, đơn GS-38DEB556BFC8. Bản Word 56 trang đã nhúng lại ảnh và giữ 7 sơ đồ. Kho chính không đổi. Xem [đối chiếu](doi-chieu-bai-giang.md). Chưa đưa lên mạng hoặc thêm biểu mẫu liên hệ.

### 25/12/2026 · Hoàn thiện giao diện và chức năng liên hệ

- Sinh viên yêu cầu giữ bộ ảnh cây cũ, bỏ thông tin giả và làm chức năng thật cho khách hàng, quản trị viên.
- Codex điều chỉnh giao diện, gỡ địa chỉ, email và giờ mở cửa chưa xác nhận. Thêm biểu mẫu gửi, mã riêng để đọc phản hồi, hộp thư quản trị, tìm kiếm, lọc, trả lời, đánh dấu và mở lại. Không thêm thư viện chạy ứng dụng. Giữ nguyên quy tắc cập nhật tồn thủ công, thanh toán COD và một tài khoản quản trị.
- Kiểm thử JSON đạt 18/18 nhóm. Trên Chrome đã thử lỗi nhập liệu, điền tên cây hoặc mã đơn, tra cứu mã sai, gửi liên hệ thành công, xử lý, mở lại, trả lời rồi đối chiếu kết quả sau đăng xuất. Kiểm tra 20 màn hình và trạng thái ở 9 độ rộng. Đã đặt, xử lý và giao đơn GS-DE0C219D47AA trên kho thử riêng, tổng 155.000 đ.
- Đã khởi động lại máy chủ cục bộ cổng 3180. Xác nhận tệp dữ liệu chính giữ nguyên. Lưu 40 ảnh trong Web/Bao_cao/Anh_GreenSpace_Lien_he. Chưa thử lại MongoDB cho chức năng mới, chưa đưa lên mạng và chưa sửa bản Word hay sơ đồ.

### 25/12/2026 · Đồng bộ sơ đồ và tiểu luận với chức năng liên hệ

- Sinh viên yêu cầu cập nhật bảy sơ đồ và hoàn thiện báo cáo theo bố cục thống nhất, giữ nguyên yêu cầu về hình ảnh, thông tin bìa, đầu trang và chân trang.
- Codex sửa bảy sơ đồ, xuất PNG bằng draw.io, lưu tệp chung, tệp riêng và gói ZIP trong Web/Bao_cao. Sơ đồ 3.5 phân biệt trạng thái liên hệ với đơn hàng, 3.6 thể hiện thêm contacts và 3.7 phác thảo biểu mẫu cùng hộp thư.
- Đã tạo bản Word riêng 66 trang, dùng đơn GS-DE0C219D47AA và 40 ảnh mới. Các mục đầu bài, bốn chương, kết quả, kết luận và hai phụ lục được cập nhật theo bản chạy cục bộ. Bảng kiểm có 52 trường hợp, gồm T01 chưa thử.
- Đã kiểm tra trang bằng Word, đối chiếu 97 mục trong các danh mục và kiểm tra dữ liệu 47 hình với nguồn trên máy. Không ghi nhận kiểm thử MongoDB cho hộp thư. Chưa thay đổi mã website trong buổi biên soạn.

### 25/12/2026 · Rà lại báo cáo và tách ảnh minh chứng

- Sinh viên yêu cầu kiểm tra nội dung, bố cục, sơ đồ và hình ảnh theo mã website, đồng thời lưu ảnh minh chứng riêng.
- Codex chạy lại 18/18 nhóm kiểm thử đạt trên JSON, kiểm tra phần gợi ý theo vị trí và chụp lại biểu mẫu liên hệ trên kho thử riêng. Chưa thử lại hộp thư với MongoDB. T01 vẫn chưa thực hiện.
- Đã sửa mô tả giá, kiểm tra số lượng đặt hàng, giới hạn gửi liên hệ và mã nội bộ của liên hệ. Cập nhật Hình 3.4, 3.6 và 4.9. Tệp mới là Web/Bao_cao/Tieu_luan_GreenSpace_Ra_soat.docx. Bản 66 trang được giữ lại để đối chiếu.
- Đã kiểm tra 55 trang bằng Word, đối chiếu 40 mục lục, 27 hình và 10 bảng với số trang. Cả 20 ảnh MC01–MC20 đã tách khỏi tệp Word và nằm tại Web/Minh_chung/Anh_thuc_hien_GreenSpace cùng danh mục HTML. Không sửa mã website.

### 26/12/2026 · Kiểm thử hộp thư trên MongoDB và bỏ hai phụ lục

- Sinh viên yêu cầu thử chức năng liên hệ trên MongoDB, sửa lỗi nếu có, cập nhật tài liệu và bỏ cả hai phụ lục khỏi Word.
- Codex sửa LH04 vì bài thử cũ luôn dùng JSON. Bổ sung kiểm tra dữ liệu trả về, mở lại kho sau khi trả lời và tra cứu sau đăng xuất. Cả MongoDB 8.0.12 trên máy và JSON đều đạt 18/18 nhóm. Dùng hai phiên Chrome riêng để kiểm tra tìm kiếm, lọc, mở lại, sửa phản hồi và tra cứu bằng mã ban đầu. Không phát hiện lỗi chức năng, không sửa mã chạy website.
- Đã xóa các cơ sở dữ liệu thử và dừng máy chủ thử cổng 27193. Mã kiểm tra SHA-256 của tệp dữ liệu chính không đổi. Chưa thử Atlas hoặc T01.
- Bản Word 47 trang đã cập nhật phần tóm tắt, Chương 3, Chương 4, kết quả, kết luận và hướng phát triển. Đã kiểm tra 74 mục chỉ trang. Giữ 7 sơ đồ và 20 ảnh giao diện, lưu ảnh minh chứng riêng.

### 26/12/2026 · Dọn thư mục và kiểm tra gói nộp

- Sinh viên yêu cầu chỉ giữ bản mới nhất của báo cáo, sơ đồ, ảnh và các tệp cần để nộp bài.
- Codex đã đối chiếu 27 hình với tài liệu Word, kiểm tra thư mục 20 ảnh minh chứng và lưu tài liệu cũ trong Web_Luu_tru_GreenSpace_26_12_2026.zip bên cạnh Web. Các đường dẫn cũ trong nhật ký được giữ theo thời điểm thực hiện.
- Đã loại 5 SVG, CSS và JavaScript của bản HTML ban đầu. Gói GreenSpace_Nop_bai.zip có 108 tệp, không kèm dữ liệu cục bộ, thư viện cài sẵn, lịch sử Git hay tài liệu nội bộ.
- Đã giải nén riêng, cài thư viện từ bộ nhớ đệm npm, dựng giao diện, chạy 18/18 nhóm kiểm thử JSON và kiểm tra tải trang, ảnh, danh sách cây và thiết lập tài khoản. Kho dữ liệu chính không đổi. Cần điền thông tin cá nhân vào Word và thay bản trong ZIP trước khi nộp.

### 26/12/2026 · Chuẩn bị thuyết trình bảo vệ

- Sinh viên yêu cầu soạn PowerPoint dựa trên báo cáo 47 trang, giữ các yêu cầu về hình ảnh và thông tin bìa.
- Codex biên soạn 15 slide kèm lời thuyết trình. Bài nói dùng đơn 155.000 đ và liên hệ về cây để bàn, có 3 sơ đồ từ Chương 3, các ảnh giao diện từ Chương 4 và kết quả kiểm thử cục bộ. Đã kiểm tra bản trình chiếu trong PowerPoint.
- Đã thêm Web/Bao_cao/Bao_ve_GreenSpace.pptx vào ZIP. Gói nộp có 109 tệp. Giữ nguyên bản Word và mã nguồn. Thông tin cá nhân còn trống để sinh viên tự điền.

### 26/12/2026 · Ôn câu hỏi trực tiếp trên mã nguồn

- Sinh viên nêu những tình huống giảng viên có thể hỏi khi xem code về thanh toán, sản phẩm, dữ liệu, giỏ, đơn và liên hệ.
- Codex đối chiếu code, soạn 15 câu hỏi và trích các đoạn liên quan. Ví dụ thêm lựa chọn chuyển khoản đã được thử trên bản sao riêng bằng JSON, Chrome và bộ 18 nhóm kiểm thử. Ví dụ chỉ lưu phương thức đã chọn, không thực hiện chuyển tiền.
- Tài liệu ôn tập lưu riêng trong Web. Không sửa chức năng, slide, báo cáo hoặc gói nộp. Chưa ghi nhận sinh viên tự làm bài thực hành này.

### 26/12/2026 · Đơn hàng, kho và chuyển khoản

- Bổ sung tra cứu bằng mã riêng, báo đơn khi mở quản trị, nút gọi khách, tự trừ tồn và chuyển khoản do người bán kiểm tra. Không nhập thông tin nhận tiền vào dữ liệu cá nhân.
- Khách chờ xác nhận còn hàng, dùng mã GS- khi chuyển, gọi hoặc tự gửi ảnh qua Zalo. Người bán kiểm tra tài khoản. Website không có kết nối ngân hàng hay lưu ảnh giao dịch.
- Bộ thử 22/22 với mỗi kho JSON và MongoDB 8.0.12. DH04 kiểm tra hai đơn tranh chậu cuối. Chrome kiểm tra hai phiên và 118 lượt kiểm tra bố cục, ảnh. Dùng dữ liệu riêng, chưa giao dịch thật.
- Đồng bộ 7 sơ đồ, 26 ảnh Chương 4, 20 ảnh minh chứng riêng, báo cáo 51 trang, 18 slide và 18 câu ôn tập. Không đưa dữ liệu cá nhân và tài liệu tự ôn vào gói nộp.

### 26/12/2026 · Dọn bản Word và đóng gói

Đã thay bản cũ bằng báo cáo 51 trang, bỏ hậu tố tạm trong tên tệp và cập nhật các liên kết. Gói nộp chỉ có một báo cáo Word. Cả 116 tệp trong ZIP đều khớp với bản trên máy.
