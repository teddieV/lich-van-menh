# DESIGN.md — Lịch Vận Mệnh 2027

Hướng đã chốt: **A + C** = nền "Giấy dó & Son" + số ngày to đổi màu và "Lời nhắc hôm nay" lấy từ tờ lịch bóc.
Bản vẽ tham chiếu: canvas "Lịch Vận Mệnh 2027 – Art direction" (artboard A+C · Ngày tốt, A+C · Ngày nên tránh).
https://claude.ai/artifact/PCjM7yUrNeLyNxmuG6tkYx

## Chất liệu: mộc bản trên giấy dó (chốt 25/12/2026)

Mẫu tham chiếu: thư mục `mau-thiet-ke` nằm cạnh repo. Bố cục và nội dung giữ như dưới đây, chỉ đổi chất liệu. Khi phần này và phần cũ nói khác nhau thì theo phần này.

**Hai mức, trộn theo loại ngày:**

| Mức | Dùng cho | Hình |
|---|---|---|
| Đậm | Đại cát (19 ngày) và xung nặng (12 ngày) | Mảng màu tràn lên mép trên, chữ và số màu giấy; đại cát có đầm sen, xung nặng có sóng dâng |
| Nhẹ | Ngày lành, xung tuổi, ngày thường | Tờ giấy xé mép; dải mây cho ngày lành, dải sóng cho xung tuổi, một nét bút cho ngày thường |

Lịch tháng dùng mức đậm: mảng vàng `moon` cao khoảng một phần tư màn hình, đầm sen, tên tháng 44px và dòng "2027, tháng 5 đến tháng 6 âm" chữ `ink`. Lịch năm cũng vậy, cùng nền vàng, hình là mặt trời son mang chữ 丁未 mọc trên sóng xanh (thay con dấu). Chưa làm: chuyển động.

Xuất lịch và Hồ sơ dùng hai màu không mang nghĩa tốt xấu: chàm `#2f3f6b` với thuyền buồm, nâu điều `#6b4420` với tờ lá số đóng dấu 命. Số ngày của mỗi loại nằm trong ô in cùng màu với lịch tháng. Bốn trụ xếp bốn cột, can trên chi dưới. Nút chính là mảng mực in (`--nut`), nút phụ là nét viền (`--nut-vien`), nút xóa chỉ là chữ đỏ gạch chân. Phần sửa tay gấp lại khi đã có hồ sơ.

Tổng quan dùng mức đậm trên nền mực: trăng vàng và bốn ngôi sao (mỗi hệ một sao). Trọng tâm đẩy mạnh để trần trên giấy, số lớn và ô ngày xanh rêu, bấm ô mở màn ngày. Cảnh báo và Mâu thuẫn dùng chung khung viền đỏ đứt, tiêu đề đỏ. Mâu thuẫn cùng cỡ chữ với Điểm hội tụ và luôn hiện đủ. Độ cụ thể là 5 chấm; hội tụ có độ cụ thể ≤ 2 mang nhãn viền mực "Chung chung, ai cũng thấy đúng". Nhận định có mốc theo giờ sinh ghi chữ màu chàm `sao`: "mốc có thể lệch 2–3 tuần nếu giờ sinh sai vài phút".

- **Điểm nhấn duy nhất là số ngày**, in như mộc bản: mép hơi sờn, có vân gỗ ngang. Mọi thứ quanh nó giữ yên.
- **Chữ đọc luôn nằm trên nền phẳng.** Vân gỗ chỉ xuất hiện từ dưới dòng loại ngày trở xuống, không cắt qua chữ nhỏ.
- **Bỏ khung hộp.** Các mục chia bằng khoảng trắng. Danh ngôn đứng thẳng trên giấy, không còn khối đen. Tiêu đề mục viết thường bằng Noto Serif, không in hoa giãn chữ.
- **Không nói bằng màu không thôi.** Trong dải tuần, ngày tốt có chấm tròn, ngày nên tránh có dấu nhân.
- **Con dấu** nền son; riêng ngày xung nặng dấu mực đen để nổi trên mảng đỏ.
- **Hoa văn là ảnh vẽ sẵn** trong `src/hoa-van`, sinh bằng `npm run hoa-van`. Chỉ số ngày dùng bộ lọc SVG lúc chạy, để máy yếu cuộn vẫn mượt.

## Tinh thần

Một tờ lịch bóc in trên giấy dó, đóng dấu son. Ấm, cổ điển, nhưng đọc nhanh như app lịch thường.
- Mở app ra, trong 1 giây phải biết: hôm nay ngày mấy, tốt hay xấu. Mọi thứ khác xếp sau.
- Màu chỉ dùng để nói ý nghĩa (tốt/xấu), không trang trí lung tung.
- Tránh: gradient, bóng đổ nặng, emoji, thẻ viền trái, icon kiểu dashboard.

## Màu

| Token | Hex | Dùng cho |
|---|---|---|
| `paper` | `#F2E8D3` | Nền app |
| `paper-card` | `#FBF6EA` | Tờ lịch (khối ngày) |
| `paper-sunk` | `#EAE0C8` | Ô phụ, nền chip |
| `line` | `#D9CCAE` | Viền mảnh |
| `line-strong` | `#CDBF9F` | Viền nút |
| `dash` | `#B8A985` | Đường kẻ đứt giữa các mục |
| `ink` | `#1C1915` | Chữ chính, đường kẻ đậm, nền khối Lời nhắc |
| `ink-2` | `#4A4234` | Chữ phụ |
| `ink-3` | `#6B5F4B` | Nhãn, chú thích nhỏ |
| `good` | `#2E6A4E` | Ngày tốt (xanh ngọc) |
| `bad` | `#A33526` | Ngày nên tránh, con dấu (đỏ son) |
| `bad-deep` | `#7E2519` | Tiêu đề mục (chữ in hoa nhỏ) |
| `gold` | `#D9B56A` | Nhãn "Lời nhắc hôm nay" trên nền mực |
| `moon` | `#C79A3B` | Phần sáng của mặt trăng; mảng màu lịch tháng; ngày hợp việc khi lọc |
| `great` | `#1F5A3F` | Ngày đại cát (tô kín) |
| `match-tint` | `#F6E7C4` | Nền lời báo |

Quy tắc màu:
- Ngày tốt: viền trên tờ lịch, số ngày, nhãn, ô chọn trong dải tuần đều dùng `good`.
- Ngày nên tránh: đổi toàn bộ sang `bad`. Ngày thường: số ngày dùng `ink`, không nhãn màu.
- Con dấu luôn là `bad` (son đỏ), chữ trong dấu: 吉 (tốt), 忌 (nên tránh), ngày thường không có dấu.
- Mọi chữ đạt tương phản ≥ 4.5:1 trên nền của nó. `good` và `bad` khác nhau cả về độ sáng, không chỉ khác sắc.
- Chế độ tối (sau này): lấy hướng B "Sơn mài": nền `#17100D`, chữ `#EFE6D2`, vàng `#D4B06A`.

## Chữ

Google Fonts, đều có bộ chữ tiếng Việt:
- **Noto Serif** (400/600/700/800, có nghiêng): số ngày, tiêu đề, ngày âm, lời nhắc (nghiêng 600).
- **Be Vietnam Pro** (400/500/600): chữ thân, nhãn, nút.
- **Noto Serif SC** (700): chỉ cho chữ Hán trong con dấu và vòng tên sao (吉 忌 司 朱 …).
- Bật `font-variant-numeric: lining-nums` toàn app.

| Vai trò | Font | Cỡ / dòng | Đậm |
|---|---|---|---|
| Số ngày (màn ngày) | Noto Serif | 128px nhẹ, 168px đậm / 1 | 800 |
| Ngày âm | Noto Serif | 20px | 700 |
| Lời nhắc | Noto Serif nghiêng | 19px / 1.45, `text-wrap: balance` | 600 |
| Tên sao | Noto Serif | 18px | 700 |
| Thân | Be Vietnam Pro | 14px / 1.5 | 400 |
| Tiêu đề mục | Be Vietnam Pro, IN HOA, giãn chữ 2px | 12px | 600 |
| Chú thích | Be Vietnam Pro | 11–13px | 400–500 |

## Khoảng cách, bo góc

- Lề màn hình 20px. Khoảng giữa các mục 16–18px.
- Bo góc nhỏ, kiểu giấy: 2–4px. Nút tròn 44×44px (vùng chạm tối thiểu 44px).
- Tờ lịch: viền 1px `line`, viền trên 6px màu loại ngày.

## Thành phần (theo thứ tự từ trên xuống ở màn chi tiết ngày)

1. **Thanh điều hướng**: nút ‹ › không viền, vùng chạm 44px, giữa là thứ (Noto Serif) và "Tháng 1, 2027". Vuốt trái/phải cũng đổi ngày.
2. **Dải tuần**: 7 ô T2–CN; số đỏ/xanh theo loại ngày; ô đang xem tô nền màu loại ngày.
3. **Lời báo** (nền `#F6E7C4`, viền `#C79A3B`), nằm trên cùng: chỉ hiện khi hôm nay nằm ngoài lịch hoặc địa chỉ sai.
4. **Tờ lịch**: loại ngày (chữ Noto Serif màu loại ngày) và lý do ("Ngọ lục hợp tuổi Mùi") · con dấu son xoay −5°, chỉ có ở ngày đại cát và ngày xung · số ngày ở giữa · hoa văn theo loại ngày · hàng dưới: **mặt trăng SVG vẽ đúng pha theo ngày âm** + ngày âm + can chi ngày/tháng/năm. Cuối cùng là dòng "Hợp: Xin việc · Ký kết" lấy từ `viecHop`, không có thì ẩn; ngay dưới là câu ranh giới 13px khi việc hợp và điều kiêng cùng mảng ("Nộp đơn chỗ mới thì được, còn rời chỗ đang làm thì khoan."), mỗi việc và mỗi điều kiêng chỉ góp một câu.
5. **Kiêng hôm nay** (ngày khác thì ghi "Kiêng ngày 7/7"): chia 2 mức, tính theo lịch, Tử Vi và Bát Tự của người dùng. **Kiêng chính** tối đa 3 điều, mỗi điều có số thứ tự đỏ son (Noto Serif 24px), câu hành động đậm 15px, dưới là lý do 13px kèm nhãn nguồn (Lịch / Tử Vi / Bát Tự, màu `bad-deep`). Bấm vào lý do thì mở một đoạn giải thích. Hai điều trùng ý gộp làm một và ghi cả hai nguồn. Không có kiêng chính thì ghi "Hôm nay không có điều kiêng lớn". **Lưu ý nhẹ** (Hóa Kỵ ở mọi cung, xung trụ giờ, thập thần khi không cùng mảng với nguồn nào khác trong ngày): mỗi điều một dòng 13px màu `ink-3`, không đánh số, nhãn "Lưu ý nhẹ · Tử Vi" hoặc "Lưu ý nhẹ · Bát Tự", bấm vào cũng mở giải thích. Cuối mục, ngày Tam Nương hay Nguyệt Kỵ có dòng "Kiêng chung (không theo lá số): …" cùng cỡ và màu. Mỗi luật có 4 cách nói, không lặp câu trong 20 ngày. Hồ sơ thiếu lá số hay giờ sinh thì nói rõ là danh sách chưa đủ. Ở khổ 360×720, điều đầu tiên phải nằm trọn trong màn hình đầu. Lời dặn nhẹ nhàng, không dọa, không hứa chắc, không nói về sức khỏe. Bảng luật: `src/rules/kieng.ts`.
6. **Lời nhắc**: chữ thẳng trên giấy, không khung, câu ở giữa, dưới là tác giả và tác phẩm (danh ngôn thế giới). Nhãn ghi "hôm nay" chỉ khi đúng là hôm nay, còn lại ghi "Lời nhắc ngày 7/7". Lấy từ `data/loi-nhac.json`.
7. **Sao trực nhật**: vòng tròn viền màu loại ngày chứa chữ Hán tên sao, tên sao + "hoàng đạo/hắc đạo", một dòng ý nghĩa. Sao khen việc mà ngày không hợp thì thêm một dòng nói theo bên nào.
8. **Giờ hoàng đạo**: lưới 3 cột, chi in đậm Noto Serif + khung giờ.
9. **Hướng xuất hành**: Hỷ Thần trái, Tài Thần phải.
10. **Chân trang**: "Tính theo lịch can chi truyền thống · chỉ để tham khảo".

**Thanh chuyển màn** dính đáy ở mọi màn: 5 mục chữ (Hôm nay, Tháng, Cả năm, Tổng quan, Hồ sơ), cao 52px, mục đang mở có một nét bút `ink` phía trên. Không dùng icon.

Chữ nhỏ nhất 12px. Vùng bấm tối thiểu 44px.

Mặt trăng: pha = 2π·(ngày âm − 1)/29.5. Nửa đầu tháng âm sáng bên phải, nửa sau sáng bên trái. Vẽ bằng hai cung (đường tròn ngoài + elip có bán trục ngang = r·|cos(pha)|). Có `role="img"` và `aria-label` ("Trăng hạ huyền, ngày 26 âm lịch").

## Các màn chặng 2 (đã vẽ trên canvas, chi tiết trong CHANG-2.md)

4 bậc ngày trên lịch: **Đại cát** tô kín `great` · **Lành** (hợp tuổi nhưng không hợp việc lớn nào) viền 2px `good` · **Xung nặng** tô kín `bad` · **Xung tuổi** viền 2px `bad`. Ngày thường không tô. Ở lịch tháng, ô có mép in không đều (`--mang` cho ô đặc, `--vien` cho ô viền).

Lịch tháng từ trên xuống: mảng đầm sen, hàng lọc việc bằng chữ có nét bút dưới mục đang chọn, lưới đặt thẳng trên giấy, chú giải, rồi hai danh sách (đại cát, ngày xung) là các dòng ngăn bằng nét mảnh, số ngày 26px màu loại ngày. Khi lọc, ngày không phải đại cát mà hợp việc thì tô `moon` chữ `ink`, ngày không hợp thì mờ đi.

Ngày có kiêng chính thêm một chấm `bad` 7px ở góc trên phải ô (lịch năm 5px); trên ô có màu thì chấm có viền `paper-card`. Chú giải "Có điều kiêng chính", chỉ hiện khi có hồ sơ.

Lịch năm từ trên xuống: mảng bình minh với "Năm 2027", 3 số đếm 34px không khung, chú giải, 12 tháng nhỏ 2 cột đặt thẳng trên giấy, tên tháng 17px, ô ngày cao 22px.

Mùng 1 và rằm có chấm `moon` 5px dưới số âm, số âm in đậm, chú giải "Mùng 1 và rằm". Mùng 1 Tết ghi "Tết" thay cho "1/1".

## Ghi chú cũ (đã thay bằng canvas)

- **Lịch tháng**: lưới 7 cột; mỗi ô có số dương (Noto Serif) + số âm nhỏ; ngày tốt chấm/viền `good`, nên tránh `bad`; ngày mùng 1 âm ghi "1/12" thay vì chỉ "1".
- **Tổng quan 2027**: các "điểm hội tụ" giữa 4 hệ dạng tờ giấy xếp chồng; mỗi điểm có nhãn hệ (Bát Tự, Tử Vi, Bản Đồ Sao, Thần Số Học), độ cụ thể (1–5 chấm), và mục "Mâu thuẫn" riêng, cùng cỡ chữ, không được giấu đi.
- **Hồ sơ**: nhập ngày giờ sinh, nơi sinh (lưu trên máy).
