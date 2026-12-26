# Bảng kiểm thử GreenSpace

[Hướng dẫn chạy website](../README.md) · [Ảnh minh chứng](../../Minh_chung/Anh_thuc_hien_GreenSpace/Danh_muc_anh.html)

Dùng mã F cho khách, A cho quản trị, B cho máy chủ, S cho bảo mật và T cho bản trực tuyến. Mỗi dòng nêu kết quả mong đợi. LH01–LH05 là các nhóm thử liên hệ.

**Cập nhật tối 26/12/2026 (`tmdt`, commit `4cdce34` — sau khi merge PR #1):** Đã đẩy lên GitHub (`https://github.com/ybao2004/greenspace`), hợp nhất **PR #1** (`feat/chinh-sach-7-trang` → `tmdt`, 7 trang chính sách riêng `#/chinh-sach/...` + bản vá CSS `.form-select` & hero hẹp), **GitHub Actions CI tích xanh** (`run #8`, `24s`). Đạt **32/32 bài kiểm thử tự động** (`10` kịch bản nghiệm thu TMĐT: 3 vai trò, coupon, sandbox HMAC/idempotency/timeout, mock 3PL 4 mã lỗi, 8 KPI thật; `W01–W03`; `POL01`). Đã kiểm chứng trực tiếp **Render Live** (`https://greenspace-1jeo.onrender.com/`) kết nối **MongoDB Atlas 8.0.40**: `0` console error, `0` lỗi mạng `4xx/5xx`, cả 7 trang chính sách hoạt động. Diễn tập `scripts/backup-restore-drill.js` đạt `ok: true`, `corruptionDetected: true`, `sha256Match: true`. Còn thiếu: khảo sát thật (`0/31`), dùng thử thật (`0/5`), merchant key VNPay/MoMo/PayOS và hợp đồng 3PL thật.

**Ngày 25/12/2026** — Đã đối chiếu F01–F18, A01–A18 trên máy qua giao diện và API. Chạy 13 nhóm kiểm thử tự động với JSON, sau đó chạy lại với MongoDB cục bộ. Cả hai lượt đều đạt 13/13. T01 hoãn. T02 dùng khung trình duyệt trên máy. Các dữ liệu mẫu dưới đây tách biệt với bản chính. Các lượt kiểm tra bộ lọc dùng thêm đơn mẫu để mỗi trạng thái có một đơn.

## Kiểm thử bổ sung cho môn Thương mại điện tử · 26/12/2026

Cả [JSON](../../Minh_chung/Kiem_thu_27_nhom/json.txt) và [MongoDB 8.0.12](../../Minh_chung/Kiem_thu_27_nhom/mongo.txt) đều đạt 27/27 nhóm. Lần kiểm tra [Chrome](../../Minh_chung/Kiem_thu_27_nhom/ui.txt) dùng kho MongoDB riêng, hai phiên khách và quản trị. Số đo và phí trong kho thử chỉ dùng kiểm tra tính năng.

| Mã | Kết quả |
|---|---|
| SP01 | Từ chối số đo sai. Lưu chiều cao, đường kính và chất liệu theo đơn. Khi xóa số đo hiện tại, đơn đã đặt vẫn giữ thông tin cũ. |
| VC01 | Chặn cập nhật thiếu quyền hoặc sai mức phí. Từ chối đơn dùng phí cũ. Đổi phí không làm thay đổi đơn đã lưu. |
| VC02 | Không hủy đơn đã nhận tiền hoặc đang giao. Doanh thu chỉ gồm tiền cây đã giao. Đơn cũ thiếu trường phí vẫn được tính. |
| DH05 | Hai yêu cầu hủy chuyển khoản cùng lúc chỉ hoàn một lần. Sau khi mở lại kho, số lượng và trạng thái vẫn đúng. |
| DH06 | Hủy COD đã xác nhận trước khi giao trả lại từng loại cây và giữ số nhập bổ sung. |

## Kiểm thử liên hệ ngày 25 và 26/12/2026

Ngày 26/12, cả JSON và MongoDB 8.0.12 trên máy đều đạt 22/22 nhóm, không bỏ qua nhóm nào. Trong đó có LH01–LH05 và DH01–DH04. Bộ thử chạy bằng Node.js 24.20.0 với dữ liệu tách riêng. Lưu kết quả trong ../../Minh_chung/2026-12-26-mongodb.txt và ../../Minh_chung/2026-12-26-json.txt.

Kiểm tra thêm trên Chrome với MongoDB cục bộ bằng hai phiên trình duyệt riêng. Khách gửi từ khung 390 px. Quản trị viên tìm theo từ khóa “ban hoc”, lọc Chờ xử lý, trả lời, mở lại và sửa phản hồi. Sau khi tải lại, lọc Đã xử lý rồi đăng xuất, khách dùng mã ban đầu xem được nội dung mới. Kết nối lại vẫn có đúng một liên hệ. Xem ../../Minh_chung/2026-12-26-lien-he-chrome.txt.

| Mã | Nội dung đã thử | Kết quả |
|---|---|---|
| LH01 | Tên trống, email sai, nội dung trống hoặc quá dài, truy cập danh sách khi chưa đăng nhập. | Yêu cầu bị từ chối. Không có liên hệ phát sinh. |
| LH02 | Lưu liên hệ, mở lại kho, kiểm tra mã sai và mã hợp lệ. | Tra cứu đúng nội dung, không trả họ tên, email hoặc mã băm. |
| LH03 | Quản trị tìm theo nội dung không dấu, lọc, đánh dấu, mở lại và gửi câu trả lời. Thử ghi khi thiếu CSRF. | Trạng thái và câu trả lời vẫn đúng sau khi tải lại. Khách xem được sau khi quản trị viên đăng xuất. Thiếu CSRF bị từ chối. |
| LH04 | Mở kho JSON hoặc MongoDB cũ chưa có contacts, thêm liên hệ rồi đọc lại. | Giữ nguyên tài khoản, đơn hàng, danh mục và sản phẩm. Đọc JSON cũ không làm thay đổi tệp. |
| LH05 | Mô phỏng lỗi ghi và gửi quá 10 yêu cầu trong một phút từ một địa chỉ. | Không báo thành công khi lưu lỗi. Trả mã 429 khi vượt giới hạn. |

Đã kiểm tra Chrome ở 320, 390, 600, 721, 768, 941, 980, 1101 và 1280 px. Không tràn ngang trên 20 màn hình và trạng thái đã đo. Xem ../../Minh_chung/Anh_thuc_hien_GreenSpace/Danh_muc_anh.html.

## Kiểm thử đơn hàng ngày 26/12/2026

| Mã | Thao tác | Kết quả với JSON và MongoDB |
|---|---|---|
| DH01 | Đặt đơn COD, thử mã đúng, sai và mã GS-. | Chỉ mã riêng hợp lệ đọc được đơn. Kết quả ẩn thông tin giao hàng và bản băm. |
| DH02 | Thử cấu hình thiếu dữ liệu, sai quyền và hợp lệ. Kiểm tra thông báo, đổi cấu hình sau khi đặt. | Cấu hình hợp lệ mới cho chọn chuyển khoản. Số đơn tăng. Đơn cũ giữ thông tin lúc đặt. |
| DH03 | Thử giao đơn chưa nhận tiền, xác nhận khoản thu và thử xác nhận lại. | Chặn giao sớm và ghi nhận trùng. Tra cứu sau đối soát thấy đã nhận tiền. |
| DH04 | Xác nhận hai đơn cùng mua số chậu cuối. | Chỉ một đơn thành công. Đơn thiếu hàng không trừ những cây khác. |

Trên Chrome, hai phiên riêng dùng chung một cơ sở dữ liệu MongoDB thử. Quản trị nhận thông báo khi có đơn. Khách tra cứu được đơn đã giao và kết quả nhận tiền của đơn chuyển khoản 45.000 đ. Kiểm tra đích liên kết gọi và Zalo, không gọi, gửi tin hoặc chuyển tiền thật. Có 118 lượt kiểm tra ảnh và chiều rộng trang trong khoảng 320–1280 px. Xem [kết quả](../../Minh_chung/2026-12-26-lien-he-chrome.txt).

## Dữ liệu để đối chiếu

- Dùng dữ liệu mẫu riêng. Giữ giá Sen đá 45.000 đ, Trầu bà 65.000 đ và Lưỡi hổ mini 75.000 đ trước khi thử. Khôi phục dữ liệu giữa các nhóm thử nếu đã sửa giá hoặc tồn kho.
- **Đơn 1** gồm 2 Sen đá và 1 Trầu bà, tổng 155.000 đ. **Đơn 2** gồm 1 Lưỡi hổ mini, tổng 75.000 đ. **Đơn 3** gồm 1 Trầu bà, tổng 65.000 đ.
- Để kiểm tra thống kê, dùng tháng mẫu chỉ có 3 đơn trên. Cho đơn 1 giao thành công, đơn 2 hủy, đơn 3 chờ xác nhận. Doanh thu dự kiến 155.000 đ, bán được 3 chậu. Khi kiểm tra chuyển tháng, dùng ngày giao để xác định tháng ghi nhận.

## Khách hàng

| Mã | Buổi | Thao tác và kết quả mong đợi | Kết quả thực tế / minh chứng |
|---|---|---|---|
| F01 | 3 | Trang chủ hiển thị cửa hàng, danh mục, cây nổi bật và đường dẫn đến danh sách. | Đã thấy menu, 4 cây nổi bật và 3 danh mục. |
| F02 | 5 | Với 10 cây đang hiển thị, danh sách có đủ 10 cây, đúng tên, ảnh, giá và đơn vị. | Đối chiếu đủ 10 thẻ và trang chi tiết, ảnh tải được, đúng tên, giá và đơn vị chậu. |
| F03 | 5 | Mở Sen đá. Chi tiết có ảnh, mô tả, xuất xứ, giá 45.000 đ và đơn vị chậu. | Đã thấy Sen đá, Đà Lạt, 45.000 đ/chậu và mô tả. |
| F04 | 5 | Tìm “trầu” thấy Trầu bà. Tìm tên không tồn tại có thông báo và có thể xóa từ khóa. | “trau” trả Trầu bà, “abcxyz” trả 0, xóa lọc được. |
| F05 | 5 | Chọn Xương rồng chỉ thấy Xương rồng tai thỏ và Xương rồng cầu trong bộ mẫu. | Lọc Xương rồng được 2 cây. |
| F06 | 5 | Lọc từ 50.000 đến 55.000 đ lấy cả hai mức giá ở biên. Kết hợp được với danh mục. | Lọc Xương rồng từ 50.000 đến 55.000 đ cho đủ hai cây. Giá âm hoặc hai cận đảo ngược có cảnh báo. |
| F07 | 5 | Chọn giá tăng dần thấy Sen đá đứng đầu. Thử giá giảm dần và xếp theo tên, danh sách vẫn đúng bộ lọc. | Đã thử tăng, giảm và tên A–Z. Sen đá 45.000 đ đứng đầu khi tăng giá, Đuôi công mini 105.000 đ khi giảm. |
| F08 | 5 | Thử Bàn học, Cạnh cửa sổ, Ban công và bỏ chọn. Kết quả lần lượt có Trầu bà, Lưỡi hổ mini, Sen đá và xóa gợi ý. | Trợ lý đã thử 3 vị trí, đúng cây và giá, bỏ chọn xóa gợi ý. |
| F09 | 5 | Mỗi cây có hướng dẫn chăm sóc riêng, gồm ánh sáng, tưới nước và nhiệt độ. | Đã mở đủ 10 trang chi tiết và đối chiếu ánh sáng, tưới nước, nhiệt độ. |
| F10 | 5 | Chi tiết Sen đá gợi ý Ngọc bích cùng danh mục. Không lặp cây đang xem hoặc hiển thị cây bị ẩn. | Sen đá gợi ý Ngọc bích. Khi ẩn Ngọc bích, mục liên quan biến mất. Hiện lại thì gợi ý trở lại. |
| F11 | 7 | Thêm Sen đá hai lần, giỏ có 2 chậu Sen đá. | Thêm Sen đá hai lần được 2 chậu. |
| F12 | 7 | Tăng, giảm, xóa cây. Không nhận số âm, số lẻ hoặc vượt tồn. Xóa hết thấy giỏ trống. | Giảm số lượng và xóa hết thấy giỏ trống. Máy chủ từ chối số lẻ, âm và vượt tồn. |
| F13 | 7 | Tạo giỏ đơn 1 được 155.000 đ. Bớt một Sen đá còn 110.000 đ. | 155.000 đ, sau khi bớt còn 110.000 đ. |
| F14 | 7 | Khách chưa đăng nhập nhập tên, điện thoại, địa chỉ, tùy chọn ghi chú và chọn cách thanh toán. | Đã đặt thử bằng thông tin giả khi chưa đăng nhập. |
| F15 | 7 | Thử tên trống, điện thoại sai, thiếu địa chỉ và giỏ rỗng. Báo lỗi đúng vị trí, giữ các trường hợp lệ. | Biểu mẫu báo tại 3 ô sai, đưa con trỏ vào ô đầu, giữ thông tin đã nhập. Giỏ trống không có nút gửi. |
| F16 | 9 | Đặt đơn hợp lệ nhận mã trùng bản ghi. Khi máy chủ báo lỗi, giỏ còn nguyên và trang cho phép thử lại. | Giả lập lỗi lưu đơn. Giỏ và thông tin còn nguyên. Gửi lại tạo đúng một đơn GS-AC693A7713BF, khớp quản trị. |
| F17 | 3 | Từ menu mở trang giới thiệu GreenSpace rồi quay lại danh sách cây. | Mở được từ menu 320 px. |
| F18 | 3 | Mở biểu mẫu, nhập họ tên, email, nội dung. Thử email sai, gửi hợp lệ, lưu mã và tra cứu. | Đã chặn dữ liệu sai, lưu đúng một liên hệ và tra cứu được bằng mã riêng. |

## Quản trị viên

| Mã | Buổi | Thao tác và kết quả mong đợi | Kết quả thực tế / minh chứng |
|---|---|---|---|
| A01 | 10 | Đăng nhập đúng vào được trang quản trị. Sai mật khẩu bị từ chối và không tạo phiên quản trị. | Đã tạo admin trên bản riêng, thử sai rồi đúng mật khẩu qua giao diện. API kiểm tra giá trị băm và đổi phiên. |
| A02 | 10 | Đăng xuất rồi tải lại trang. Phải đăng nhập lại và phiên cũ không đọc được đơn. | Đăng xuất và tải lại vẫn ở màn hình đăng nhập. API từ chối phiên cũ. |
| A03 | 14 | Trang tổng quan khớp danh sách cây, số đơn, đơn mới, doanh thu và cảnh báo tồn. | Bản thử có 10 cây, 5 đơn, 1 đơn chờ, doanh thu 155.000 đ, cảnh báo 2 cây sắp hết. Đúng với dữ liệu mẫu riêng. |
| A04 | 11 | Xem đủ cây đang bán và cây ẩn, phân biệt được trạng thái. | Cây ẩn vẫn có nhãn trong quản trị. Bộ lọc Đã ẩn tìm đúng cây. |
| A05 | 12 | Thêm cây với ảnh có sẵn. Cây xuất hiện đúng danh mục sau khi tải lại. Giá âm bị từ chối. | Đã thêm Cây kiểm thử bằng ảnh 7, giá 30.000 đ. Xuất hiện trong danh mục mới. Biểu mẫu chặn giá âm. |
| A06 | 12 | Đổi Trầu bà từ 65.000 lên 70.000 đ. Đơn 1 vẫn là 155.000 đ. Đặt mới cùng số lượng được 160.000 đ. | Đổi Trầu bà lên 70.000 đ, đơn cũ vẫn 155.000 đ. API tính đơn mới 160.000 đ. |
| A07 | 12 | Xóa cây thử chưa có đơn. Cây đã có trong đơn được giữ lại, có thể chuyển sang ẩn. | Sau sửa, xóa được cây thử. Xóa Sen đá đã có đơn bị chặn và có gợi ý ẩn cây. |
| A08 | 12 | Ẩn cây rồi kiểm tra danh sách, tìm kiếm và đường dẫn chi tiết của khách. Hiện lại thì khách xem được. | Cây ẩn không có trong danh sách, tìm kiếm, liên quan hoặc trang chi tiết từ liên kết cũ. Hiện lại được. |
| A09 | 11 | Tạo, đổi tên và xóa danh mục trống. Thử xóa danh mục còn cây, dữ liệu được giữ nguyên. | Thêm, đổi tên, thử xóa khi còn cây bị chặn. Xóa cây rồi xóa danh mục thành công, tải lại còn 3 danh mục. |
| A10 | 12 | Nhập tồn 0 thấy hết hàng. Nhập 4 rồi tải lại thấy 4. Số âm và số thập phân bị từ chối. | Tồn 0 hiện Hết hàng, không cho thêm. Sửa thành 4 lưu được. Chặn 1,5 trên giao diện và tồn âm tại API. |
| A11 | 11 | Tìm theo tên kết hợp bộ lọc danh mục và trạng thái, bỏ lọc thấy lại danh sách đầy đủ. | Kết hợp tên, danh mục mới và Đã ẩn tìm đúng một cây. Xóa bộ lọc và tìm lại thành công. |
| A12 | 13 | Danh sách có mã đơn, ngày đặt, trạng thái và tổng tiền. Lọc theo trạng thái trả về đúng đơn. | Bản thử có 5 đơn ở 5 trạng thái. Mỗi bộ lọc trả đúng một mã. Bỏ lọc thấy đủ 5 đơn. |
| A13 | 13 | Mở đơn 1, đối chiếu người nhận, ghi chú, từng dòng cây, giá lúc đặt và tổng tiền. | Thấy người nhận mẫu và hai dòng hàng 90.000 đ, 65.000 đ. |
| A14 | 13 | Xác nhận đơn, chuyển sang đang giao rồi đã giao. Tải lại giữ đúng trạng thái và ngày giao. Không cho bỏ qua bước. | Đi đủ các bước, có giờ giao. API từ chối bỏ qua bước. |
| A15 | 13 | Hủy đơn 2 khi còn chờ. Đơn hủy vẫn có trong lịch sử. Từ chối hủy đơn đã giao. | Hủy đơn GS-AC693A7713BF qua hộp xác nhận. Đơn còn trong bộ lọc Đã hủy. API chặn hủy đơn đã giao. |
| A16 | 14 | Tháng mẫu có doanh thu 155.000 đ. Tháng chưa giao đơn nào là 0 đ. Tổng trên biểu đồ khớp bảng. | Tháng 12/2026 hiển thị 155.000 đ, chuyển tháng 11/2026 thấy 0 đ, khớp biểu đồ. |
| A17 | 14 | Sen đá đứng đầu với 2 chậu. Trầu bà có 1 chậu đã giao. Đơn chờ và đơn hủy không được cộng. | Thống kê Sen đá 2 chậu, Trầu bà 1 chậu. |
| A18 | 14 | Thử các mức tồn 0, 1, 3, 4. Theo ngưỡng đề xuất, chỉ 1 và 3 thuộc nhóm sắp hết. | Đúng ngưỡng 1–3 qua kiểm thử. Trang hiển thị Lưỡi hổ mini và Kim tiền mini. |

## Máy chủ, bảo mật và triển khai

| Mã | Buổi | Thao tác và kết quả mong đợi | Kết quả thực tế / minh chứng |
|---|---|---|---|
| B01 | 8 | API danh sách lấy cây từ MongoDB và bỏ cây ẩn. Thử dữ liệu rỗng và lỗi kết nối, giao diện báo đúng tình huống. | JSON và MongoDB trên máy đều trả đủ 10 cây ban đầu. Đã giả lập lỗi đọc, dữ liệu rỗng rồi thử lại thành công. Chưa dùng Atlas. |
| B02 | 8 | API chi tiết trả đúng cây theo mã. Mã hợp lệ nhưng không tồn tại hoặc cây bị ẩn trả 404. | Đúng giá Sen đá, mã lạ và cây ẩn trả 404. |
| B03 | 9 | API nhận thông tin người nhận và từng mã cây kèm số lượng. Đơn hợp lệ nhận mã đơn và mã tra cứu riêng. | Tạo đơn trả mã và tổng tiền. |
| B04 | 9 | Máy chủ tự tính giá. Thử tổng tiền sai, thiếu địa chỉ, mã lạ, cây ẩn, hết hàng, số lượng âm hoặc vượt tồn. Không lưu sai giá hay đơn không hợp lệ. | Đã thử mã, số lượng, giá và thông tin sai, kể cả cây hết hàng. |
| B05 | 9 | Mỗi lần đặt thành công tạo một bản ghi chờ xác nhận, có thời điểm đặt, đơn giá, số lượng và tổng đúng sau khi tải lại. | Mở lại cả hai kho thử, đúng mã và trạng thái chờ. Đơn trên giao diện khớp số tiền và mã ở quản trị. |
| B06 | 9 | Thử lỗi ghi trong môi trường thử nghiệm. Máy chủ trả lỗi dễ hiểu, không lộ thông tin kết nối, giao diện không báo thành công. | Giả lập lỗi ghi, API trả 500 và không tạo đơn. Trình duyệt cho thử lại, giữ giỏ và thông tin khách. |
| S01 | 10 | Khi chưa đăng nhập, gọi từng API quản trị của dự án. Máy chủ từ chối đọc đơn và thay đổi dữ liệu. Thử lại sau khi hoàn thành các buổi 11–14. | Đã thử đọc và ghi API quản trị khi chưa đăng nhập, bị từ chối. |
| S02 | 10 | Sau khi hết phiên hoặc đăng xuất, máy chủ từ chối quyền quản trị. Kiểm tra mật khẩu không lưu dạng rõ và thông tin phiên không nằm trong ảnh nộp. | Kiểm tra băm, đăng xuất, phiên cũ và hết hạn sau 1 giây trên máy chủ thử. Xem cửa hàng không gia hạn quyền. Bản chính dùng 30 phút. |
| S03 | 10 | Thử yêu cầu quản trị thay đổi dữ liệu thiếu hoặc sai mã CSRF. Máy chủ từ chối và dữ liệu giữ nguyên. Thử lại với yêu cầu hợp lệ. | Yêu cầu thiếu hoặc sai mã bị từ chối, yêu cầu hợp lệ hoạt động. |
| T01 | 16 | Trên bản trực tuyến, khách đặt đơn, quản trị viên đăng nhập, tải lại trang, xử lý đơn, đối chiếu doanh thu rồi đăng xuất. Thử lại S01–S03. | Hoãn theo lựa chọn chạy trên máy. |
| T02 | 16 | Thử màn hình khách và quản trị tại 320, 768, 1280 px. Phím Tab đến được các nút, thấy rõ mục đang chọn và trang không tràn ngang. | Không tràn ngang tại 320, 768, 1280 px trên các trang đã đo. Thử Tab, Enter và Escape ở menu, biểu mẫu và thao tác quản trị. Chưa kiểm tra mọi phím trên mọi trình duyệt. |

## Ghi nhận lỗi

| Ngày | Mã kiểm thử | Kết quả sai và cách lặp lại | Cách sửa / commit | Kết quả thử lại và tên ảnh |
|---|---|---|---|---|
| 25/12 | A07, A09 | Giao diện gửi DELETE trống nên bị báo sai nguồn. Kiểm thử cũ gửi JSON nên bỏ sót lỗi. | Dùng chung hàm tạo yêu cầu cho giao diện và kiểm thử, gửi {} khi xóa. aad567a | Thử lại trên trình duyệt thành công. Quy tắc giữ cây đã có đơn và danh mục còn cây vẫn hoạt động. |
| 25/12 | A07, A09 | MongoDB có thể nạp lại dữ liệu mẫu sau khi xóa hết cây và danh mục. | Chỉ nạp lần đầu khi chưa có hai collection. aad567a | Mở kho thử lần nữa vẫn trống, giữ lịch sử đơn. |
| 25/12 | F06, F15, F16 | Khoảng giá sai thiếu giải thích. Giỏ chưa cập nhật ngay khi quản trị đổi giá trong lúc nhập địa chỉ. | Hiển thị lỗi tại ô nhập, tải lại cây khi có xung đột. aad567a | Giữ thông tin người nhận, đổi từ 45.000 lên 49.000 đ, tồn 0 khóa gửi. |
| 25/12 | S02, T02 | Truy cập cửa hàng có thể kéo dài phiên quản trị. Menu điện thoại khó dùng bằng bàn phím, chân trang lệch lề. | Tách thời điểm hết hạn, đặt lại tiêu điểm, sửa lề. aad567a | Thử hết phiên rút ngắn, dùng Tab và Escape ở menu, kiểm tra lề tại 320 và 1280 px. |

## Điều chỉnh kiểm thử ngày 26/12/2026

Trước đây, LH04 luôn mở tệp JSON kể cả khi bật GS_TEST_MONGO. Đã tách hai trường hợp theo kho được chọn. LH02 kiểm tra thêm việc ẩn mã nội bộ và mã băm khi tra cứu. LH03 mở lại kho sau khi trả lời và kiểm tra trạng thái cùng nội dung đã lưu. Ca đăng xuất kiểm tra khách vẫn đọc được phản hồi. LH05 mô phỏng lỗi ghi ở lớp lưu dữ liệu. Chưa thử ngắt dịch vụ MongoDB trong lúc ghi.
