# Bảng kiểm thử GreenSpace

[Trở về kế hoạch](project-plan.md) · [Mở nhật ký](nhat-ky.md)

Dùng mã F cho khách, A cho quản trị, B cho máy chủ, S cho bảo mật và T cho bản trực tuyến. Mỗi dòng nêu kết quả mong đợi. Dấu **—** nghĩa là chưa ghi kết quả. Khi thử, thay dấu này bằng ngày, kết quả thực tế và tên ảnh hoặc mã lỗi. Ghi cả lần thử lại nếu đã sửa lỗi.

**Ngày 25/12/2026** — Cột kết quả ghi các kiểm tra của trợ lý trên máy. Các mục chỉ ghi API chưa được thử đầy đủ qua giao diện. T01 chưa chạy. Các kịch bản bên dưới mô tả bộ mẫu, độc lập với dữ liệu đang sử dụng.

## Dữ liệu để đối chiếu

- Dùng dữ liệu mẫu riêng. Giữ giá Sen đá 45.000 đ, Trầu bà 65.000 đ và Lưỡi hổ mini 75.000 đ trước khi thử. Khôi phục dữ liệu giữa các nhóm thử nếu đã sửa giá hoặc tồn kho.
- **Đơn 1** gồm 2 Sen đá và 1 Trầu bà, tổng 155.000 đ. **Đơn 2** gồm 1 Lưỡi hổ mini, tổng 75.000 đ. **Đơn 3** gồm 1 Trầu bà, tổng 65.000 đ.
- Để kiểm tra thống kê, dùng tháng mẫu chỉ có 3 đơn trên. Cho đơn 1 giao thành công, đơn 2 hủy, đơn 3 chờ xác nhận. Doanh thu dự kiến 155.000 đ, bán được 3 chậu. Khi kiểm tra chuyển tháng, dùng ngày giao để xác định tháng ghi nhận.

## Khách hàng

| Mã | Buổi | Thao tác và kết quả mong đợi | Kết quả thực tế / minh chứng |
|---|---|---|---|
| F01 | 3 | Trang chủ hiển thị cửa hàng, danh mục, cây nổi bật và đường dẫn đến danh sách. | Đã thấy menu, 4 cây nổi bật và 3 danh mục. |
| F02 | 5 | Với 10 cây đang hiển thị, danh sách có đủ 10 cây, đúng tên, ảnh, giá và đơn vị. | Hiện 10 cây và giá trong danh sách. Chưa đối chiếu thủ công từng ảnh. |
| F03 | 5 | Mở Sen đá. Chi tiết có ảnh, mô tả, xuất xứ, giá 45.000 đ và đơn vị chậu. | Đã thấy Sen đá, Đà Lạt, 45.000 đ/chậu và mô tả. |
| F04 | 5 | Tìm “trầu” thấy Trầu bà. Tìm tên không tồn tại có thông báo và có thể xóa từ khóa. | “trau” trả Trầu bà, “abcxyz” trả 0, xóa lọc được. |
| F05 | 5 | Chọn Xương rồng chỉ thấy Xương rồng tai thỏ và Xương rồng cầu trong bộ mẫu. | Lọc Xương rồng được 2 cây. |
| F06 | 5 | Lọc từ 50.000 đến 55.000 đ lấy cả hai mức giá ở biên. Kết hợp được với danh mục. | Cả hai cây 50.000 và 55.000 đ đều xuất hiện. |
| F07 | 5 | Chọn giá tăng dần thấy Sen đá đứng đầu. Thử giá giảm dần và xếp theo tên, danh sách vẫn đúng bộ lọc. | Đã thử giá tăng dần. Chưa thử hết các thứ tự. |
| F08 | 5 | Thử Bàn học, Cạnh cửa sổ, Ban công và bỏ chọn. Kết quả lần lượt có Trầu bà, Lưỡi hổ mini, Sen đá và xóa gợi ý. | Trợ lý đã thử 3 vị trí, đúng cây và giá, bỏ chọn xóa gợi ý. |
| F09 | 5 | Mỗi cây có hướng dẫn chăm sóc riêng, gồm ánh sáng, tưới nước và nhiệt độ. | Đã xem đủ ba thông tin của Sen đá. Lệnh kiểm tra xác nhận 10 cây có dữ liệu. |
| F10 | 5 | Chi tiết Sen đá gợi ý Ngọc bích cùng danh mục. Không lặp cây đang xem hoặc hiển thị cây bị ẩn. | Sen đá gợi ý Ngọc bích. Chưa thử riêng cây liên quan bị ẩn trên trình duyệt. |
| F11 | 7 | Thêm Sen đá hai lần, giỏ có 2 chậu Sen đá. | Thêm Sen đá hai lần được 2 chậu. |
| F12 | 7 | Tăng, giảm, xóa cây. Không nhận số âm, số lẻ hoặc vượt tồn. Xóa hết thấy giỏ trống. | Giảm số lượng và xóa hết thấy giỏ trống. Máy chủ từ chối số lẻ, âm và vượt tồn. |
| F13 | 7 | Tạo giỏ đơn 1 được 155.000 đ. Bớt một Sen đá còn 110.000 đ. | 155.000 đ, sau khi bớt còn 110.000 đ. |
| F14 | 7 | Khách chưa đăng nhập nhập tên, điện thoại, địa chỉ, tùy chọn ghi chú và xem số tiền COD. | Đã đặt thử bằng thông tin giả khi chưa đăng nhập. |
| F15 | 7 | Thử tên trống, điện thoại sai, thiếu địa chỉ và giỏ rỗng. Báo lỗi đúng vị trí, giữ các trường hợp lệ. | API từ chối dữ liệu sai. Chưa thử hết thông báo trên biểu mẫu. |
| F16 | 9 | Đặt đơn hợp lệ nhận mã trùng bản ghi. Khi máy chủ báo lỗi, giỏ còn nguyên và trang cho phép thử lại. | Mã GS-566B402348F7 khớp quản trị. Đã mô phỏng lỗi ghi ở API. |
| F17 | 3 | Từ menu mở trang giới thiệu GreenSpace rồi quay lại danh sách cây. | Mở được từ menu 320 px. |
| F18 | 3 | Mở trang liên hệ, đọc được thông tin cửa hàng mẫu và địa chỉ trên điện thoại. | Đã xem địa chỉ và email mẫu ở 320 px. |

## Quản trị viên

| Mã | Buổi | Thao tác và kết quả mong đợi | Kết quả thực tế / minh chứng |
|---|---|---|---|
| A01 | 10 | Đăng nhập đúng vào được trang quản trị. Sai mật khẩu bị từ chối và không tạo phiên quản trị. | Đã tạo trên bản thử. API từ chối mật khẩu sai, chấp nhận mật khẩu đúng. |
| A02 | 10 | Đăng xuất rồi tải lại trang. Phải đăng nhập lại và phiên cũ không đọc được đơn. | Đăng xuất về màn hình đăng nhập. API từ chối phiên cũ. |
| A03 | 14 | Trang tổng quan khớp danh sách cây, số đơn, đơn mới, doanh thu và cảnh báo tồn. | Thấy 10 cây, 1 đơn chờ, 0 đ trước khi giao. |
| A04 | 11 | Xem đủ cây đang bán và cây ẩn, phân biệt được trạng thái. | Đã thấy danh sách sản phẩm quản trị. Đã thử ẩn ở API. |
| A05 | 12 | Thêm cây với ảnh có sẵn. Cây xuất hiện đúng danh mục sau khi tải lại. Giá âm bị từ chối. | API tạo được cây thử và từ chối giá âm. |
| A06 | 12 | Đổi Trầu bà từ 65.000 lên 70.000 đ. Đơn 1 vẫn là 155.000 đ. Đặt mới cùng số lượng được 160.000 đ. | Đổi Trầu bà lên 70.000 đ, đơn cũ vẫn 155.000 đ. API tính đơn mới 160.000 đ. |
| A07 | 12 | Xóa cây thử chưa có đơn. Cây đã có trong đơn được giữ lại, có thể chuyển sang ẩn. | API xóa được cây thử và chặn xóa cây có trong đơn. |
| A08 | 12 | Ẩn cây rồi kiểm tra danh sách, tìm kiếm và đường dẫn chi tiết của khách. Hiện lại thì khách xem được. | API ẩn cây khỏi danh sách và chi tiết, hiện lại thành công. |
| A09 | 11 | Tạo, đổi tên và xóa danh mục trống. Thử xóa danh mục còn cây, dữ liệu được giữ nguyên. | API tạo, đổi tên, chặn xóa khi còn cây và xóa danh mục trống. |
| A10 | 12 | Nhập tồn 0 thấy hết hàng. Nhập 4 rồi tải lại thấy 4. Số âm và số thập phân bị từ chối. | API chặn tồn âm, từ chối đặt cây tồn 0. |
| A11 | 11 | Tìm theo tên kết hợp bộ lọc danh mục và trạng thái, bỏ lọc thấy lại danh sách đầy đủ. | Lọc Cây lá và tìm “trầu” thấy Trầu bà. |
| A12 | 13 | Danh sách có mã đơn, ngày đặt, trạng thái và tổng tiền. Lọc theo trạng thái trả về đúng đơn. | Thấy đúng đơn chờ. Chưa thử đủ các bộ lọc trạng thái. |
| A13 | 13 | Mở đơn 1, đối chiếu người nhận, ghi chú, từng dòng cây, giá lúc đặt và tổng tiền. | Thấy người nhận mẫu và hai dòng hàng 90.000 đ, 65.000 đ. |
| A14 | 13 | Xác nhận đơn, chuyển sang đang giao rồi đã giao. Tải lại giữ đúng trạng thái và ngày giao. Không cho bỏ qua bước. | Đi đủ các bước, có giờ giao. API từ chối bỏ qua bước. |
| A15 | 13 | Hủy đơn 2 khi còn chờ. Đơn hủy vẫn có trong lịch sử. Từ chối hủy đơn đã giao. | API hủy thành công đơn chờ, chặn hủy đơn đã giao. |
| A16 | 14 | Tháng mẫu có doanh thu 155.000 đ. Tháng chưa giao đơn nào là 0 đ. Tổng trên biểu đồ khớp bảng. | Tháng 12 hiển thị 155.000 đ, bài thử tháng trống trả 0. |
| A17 | 14 | Sen đá đứng đầu với 2 chậu. Trầu bà có 1 chậu đã giao. Đơn chờ và đơn hủy không được cộng. | Thống kê Sen đá 2 chậu, Trầu bà 1 chậu. |
| A18 | 14 | Thử các mức tồn 0, 1, 3, 4. Theo ngưỡng đề xuất, chỉ 1 và 3 thuộc nhóm sắp hết. | Đúng ngưỡng 1–3 qua kiểm thử. Trang hiển thị Lưỡi hổ mini và Kim tiền mini. |

## Máy chủ, bảo mật và triển khai

| Mã | Buổi | Thao tác và kết quả mong đợi | Kết quả thực tế / minh chứng |
|---|---|---|---|
| B01 | 8 | API danh sách lấy cây từ MongoDB và bỏ cây ẩn. Thử dữ liệu rỗng và lỗi kết nối, giao diện báo đúng tình huống. | API trả 10 cây, lọc cây ẩn ở chế độ JSON. Chưa thử Atlas. |
| B02 | 8 | API chi tiết trả đúng cây theo mã. Mã hợp lệ nhưng không tồn tại hoặc cây bị ẩn trả 404. | Đúng giá Sen đá, mã lạ và cây ẩn trả 404. |
| B03 | 9 | API nhận thông tin người nhận và từng mã cây kèm số lượng. Đơn hợp lệ nhận mã đơn mới. | Tạo đơn trả mã và tổng tiền. |
| B04 | 9 | Máy chủ tự tính giá. Thử tổng tiền sai, thiếu địa chỉ, mã lạ, cây ẩn, hết hàng, số lượng âm hoặc vượt tồn. Không lưu sai giá hay đơn không hợp lệ. | Đã thử mã, số lượng, giá và thông tin sai, kể cả cây hết hàng. |
| B05 | 9 | Mỗi lần đặt thành công tạo một bản ghi chờ xác nhận, có thời điểm đặt, đơn giá, số lượng và tổng đúng sau khi tải lại. | Mở lại tệp thử, đúng mã và trạng thái chờ. |
| B06 | 9 | Thử lỗi ghi trong môi trường thử nghiệm. Máy chủ trả lỗi dễ hiểu, không lộ thông tin kết nối, giao diện không báo thành công. | Giả lập lỗi ghi, API trả 500, không lộ chi tiết hoặc tạo thêm đơn. |
| S01 | 10 | Khi chưa đăng nhập, gọi từng API quản trị của dự án. Máy chủ từ chối đọc đơn và thay đổi dữ liệu. Thử lại sau khi hoàn thành các buổi 11–14. | Đã thử đọc và ghi API quản trị khi chưa đăng nhập, bị từ chối. |
| S02 | 10 | Sau khi hết phiên hoặc đăng xuất, máy chủ từ chối quyền quản trị. Kiểm tra mật khẩu không lưu dạng rõ và thông tin phiên không nằm trong ảnh nộp. | Đã thử đăng xuất, phiên cũ và giá trị băm. Chưa chờ hết 30 phút. |
| S03 | 10 | Thử yêu cầu quản trị thay đổi dữ liệu thiếu hoặc sai mã CSRF. Máy chủ từ chối và dữ liệu giữ nguyên. Thử lại với yêu cầu hợp lệ. | Yêu cầu thiếu hoặc sai mã bị từ chối, yêu cầu hợp lệ hoạt động. |
| T01 | 16 | Trên bản trực tuyến, khách đặt đơn, quản trị viên đăng nhập, tải lại trang, xử lý đơn, đối chiếu doanh thu rồi đăng xuất. Thử lại S01–S03. | — |
| T02 | 16 | Thử màn hình khách và quản trị tại 320, 768, 1280 px. Phím Tab đến được các nút, thấy rõ mục đang chọn và trang không tràn ngang. | Đã đo cục bộ trên 3 cỡ màn hình. Chưa thử toàn bộ phím Tab và bản trực tuyến. |

## Ghi nhận lỗi

| Ngày | Mã kiểm thử | Kết quả sai và cách lặp lại | Cách sửa / commit | Kết quả thử lại và tên ảnh |
|---|---|---|---|---|
| — | — | — | — | — |
