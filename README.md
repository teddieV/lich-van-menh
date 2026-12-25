# Lịch Vận Mệnh 2027

Lịch ngày tốt, ngày xung, lời nhắc mỗi ngày và Tổng quan năm. Chạy hoàn toàn trên máy người dùng, mở được khi không có mạng.

Repo và trang web không chứa hồ sơ cá nhân. Hồ sơ nạp ở màn Hồ sơ và chỉ lưu trong trình duyệt trên máy đó. Tính theo lịch can chi truyền thống, chỉ để tham khảo.

## Lệnh thường dùng

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy thử trên máy |
| `npm test` | Chạy toàn bộ test |
| `npm run build` | Tạo bản web trong `dist`, tự dừng nếu có dữ liệu cá nhân lọt vào |
| `npm run profile:pack` | Gộp hồ sơ thành `data/ho-so-app.json` để nạp vào app (file này không vào git) |

## Đưa lên GitHub Pages

1. Trên GitHub, tạo repo mới, để trống (không thêm README). Tài khoản miễn phí cần repo công khai mới dùng được Pages.
2. Trong repo: Settings → Pages → Source, chọn **GitHub Actions**. Làm bước này trước khi đẩy mã lên.
3. Trên máy, nối repo và đẩy nhánh `main` (thay địa chỉ bằng địa chỉ repo của bạn):

   ```
   git remote add origin https://github.com/TEN-TAI-KHOAN/TEN-REPO.git
   git push -u origin main
   ```

4. Mở tab Actions chờ dấu xanh. Địa chỉ app là `https://TEN-TAI-KHOAN.github.io/TEN-REPO/`. Từ sau, mỗi lần đẩy `main` là web tự cập nhật.

## Cài lên điện thoại Android

1. Mở địa chỉ app bằng Chrome.
2. Bấm nút ba chấm → **Thêm vào màn hình chính** → **Cài đặt**. Nếu không thấy biểu tượng, vào Cài đặt của máy, tìm quyền của Chrome và cho phép tạo lối tắt trên màn hình chính.
3. Chép `ho-so-app.json` sang điện thoại bằng cáp USB hoặc Drive riêng của bạn.
4. Mở app từ biểu tượng → **Hồ sơ** → **Chọn file** → chọn `ho-so-app.json`. Chỉ cần làm một lần, và làm lại khi file thay đổi.

Đừng xóa dữ liệu của Chrome hay của trang này, vì hồ sơ sẽ mất và phải nạp lại. Khi có bản mới, app tải ngầm; đóng hẳn app rồi mở lại là dùng bản mới.
