# Lưu phiên bản cá nhân tiếp theo

Thực hành theo Chương 1, trang 14–16. Dùng Terminal trong thư mục greenspace.

## 1. Kiểm tra kho

Chạy `git status`. Nếu đã thấy nhánh main, bỏ qua lệnh khởi tạo. Nếu vừa giải nén bản ZIP và Git báo chưa có kho, chạy `git init -b main`.

## 2. Kiểm tra tên người tạo commit

Chạy riêng hai lệnh sau.

```powershell
git config user.name
git config user.email
```

Nếu chưa có thông tin, thay hai giá trị mẫu dưới đây bằng tên bạn muốn hiển thị và email dùng cho Git. Có thể dùng địa chỉ noreply từ tài khoản GitHub. Hai lệnh này chỉ áp dụng cho kho đang mở.

```powershell
git config --local user.name "TEN_CUA_BAN"
git config --local user.email "EMAIL_GIT_CUA_BAN"
```

## 3. Ghi lại phiên bản đã tự kiểm tra

Điền thông tin trong README.md, ghi rõ phần được AI hỗ trợ, rồi kiểm tra tên tệp trước khi commit.

```powershell
npm.cmd test
git add index.html src server public tests data docs README.md package.json package-lock.json Chay-GreenSpace.cmd .gitignore
git status
git diff --cached --stat
git commit -m "Cập nhật kết quả tự kiểm tra quy trình đặt hàng"
git log --oneline
```

Chỉ dùng thông điệp này khi đúng với công việc bạn đã thực hiện. Chụp lại lịch sử commit cho báo cáo.

## 4. Đưa lên GitHub khi đã sẵn sàng

Tạo kho trống tên greenspace trên GitHub. Không tạo thêm README trên GitHub khi đã có README ở máy. Kiểm tra quyền xem của kho trước khi chia sẻ. Thay TEN_TAI_KHOAN bằng tên tài khoản thật.

```powershell
git remote -v
git remote add origin https://github.com/TEN_TAI_KHOAN/greenspace.git
git push -u origin main
```

Nếu đã có origin, hãy kiểm tra URL và bỏ qua lệnh thêm origin. Sau khi đẩy thành công, kiểm tra tệp trên GitHub, lưu URL vào README và chụp lại trang kho. Không đưa mật khẩu, token hay tệp .env lên kho.
