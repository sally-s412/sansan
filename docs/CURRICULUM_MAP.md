# Bản đồ chương trình

Dữ liệu gốc: `src/content/modules.ts`, `src/content/lessons/*.ts`, `src/content/catalog.ts`. Kiểm tra toàn vẹn bằng `npm run check:content`.

## 12 học phần

| ID | Học phần | Trạng thái | Tiên quyết | Bài ưu tiên |
|---|---|---|---|---|
| M01 | Nền tảng báo chí | Có thể học | — | L01 |
| M02 | Đạo đức và xác minh | Có thể học | M01 | L04 |
| M03 | Cơ quan báo chí và đài truyền hình | Có thể học | — | L02 |
| M04 | Tìm đề tài và tác nghiệp | Có thể học | M01 | L03, L05 |
| M05 | Viết và biên tập | Có thể học | M02 | L06 |
| M06 | Kể chuyện bằng hình ảnh | Có thể học | M01 | L07 |
| M07 | Máy quay, ánh sáng và âm thanh | **Chưa đủ nguồn** | M06 | — |
| M08 | Sản xuất tin và phóng sự | Có thể học | M04, M06 | L08, L11 |
| M09 | Trường quay và trực tiếp | Có thể học | M08 | L10 |
| M10 | Thể loại chương trình | **Đang biên soạn** | M01 | — (L01 là nền) |
| M11 | Báo chí đa nền tảng | Có thể học | M05 | L12 |
| M12 | Quản lý sản xuất và sản phẩm | Có thể học | M03 | L09 |

Ghi chú M02: phần pháp luật Việt Nam chưa đủ nguồn — chưa đưa khẳng định điều khoản nào.

## 12 bài ưu tiên

Thời lượng = đọc + thực hành (phút). Tất cả: `needs-source-review`, phiên bản 0.1.0.

| Bài | Học phần | Tên | Cấp | Thời lượng | Tiên quyết | Công cụ thực hành | Nguồn tham chiếu |
|---|---|---|---|---|---|---|---|
| L01 | M01 | Phân biệt tin, phóng sự, tọa đàm và tài liệu | Nền tảng | 14 + 15 | — | (phân tích) | S01, S03 |
| L02 | M03 | Ai làm gì trong một ê-kíp và tòa soạn mô phỏng | Nền tảng | 16 + 15 | — | Tòa soạn | S10, S11 |
| L03 | M04 | Từ sự kiện đến đề tài và góc tiếp cận | Nền tảng | 15 + 25 | L01 | Pitch | S04, S05 |
| L04 | M02 | Lập bảng dữ kiện và kế hoạch xác minh | Nền tảng | 16 + 25 | L03 | Bảng xác minh | S02, S12, X02 |
| L05 | M04 | Thiết kế phỏng vấn và câu hỏi tiếp nối | Nền tảng | 15 + 20 | L03, L04 | Kế hoạch phỏng vấn | S04, S07 |
| L06 | M05 | Viết tin ngắn từ bộ dữ kiện | Nền tảng | 14 + 25 | L04 | (viết) | S02, S12 |
| L07 | M06 | Kể chuyện bằng chuỗi cảnh và shot list | Nền tảng | 16 + 25 | L01 | Shot list | S03, S07 |
| L08 | M08 | Lập kịch bản hai cột hình/tiếng | Trung cấp | 15 + 30 | L06, L07 | Kịch bản hai cột | S04, S07 |
| L09 | M12 | Lập lịch và kế hoạch sản xuất | Trung cấp | 17 + 30 | L02 | Kế hoạch sản xuất | S06 |
| L10 | M09 | Hiểu rundown và kiểm soát thời lượng | Trung cấp | 16 + 25 | L08 | Rundown | S11, S10 |
| L11 | M08 | Duyệt nội dung, kiểm tra kỹ thuật và sửa sai | Trung cấp | 15 + 20 | L04, L08 | Hồ sơ (checklist duyệt) | S12, X02 |
| L12 | M11 | Chuyển một đề tài sang bài web, video và audio | Trung cấp | 15 + 25 | L06, L08 | (chuyển thể) | S02, S07 |

Mỗi bài có: mục tiêu quan sát được, bối cảnh nghề (khi nào/ai/phối hợp/đầu vào/đầu ra/người duyệt), kiến thức, thuật ngữ, ví dụ phân tích (giả định), lỗi thường gặp, 3–5 câu quiz có giải thích, bài tập ứng dụng có rubric và bài mẫu, câu hỏi ôn, tham chiếu nguồn.

## 4 lộ trình

- **Nền tảng tổng quan** — hiểu cơ quan báo chí/đài vận hành thế nào.
- **Phóng viên / biên tập** — từ sự kiện đến bản tin chính xác, duyệt được.
- **Sản xuất truyền hình** — shot list, kịch bản hai cột, rundown, phòng điều khiển.
- **Quản lý sản xuất / dự án** — lịch, người, rủi ro, chất lượng, thẩm quyền duyệt.

## Capstone

“Từ đề tài đến hồ sơ sản xuất phóng sự 3 phút”: pitch → bảng dữ kiện → kế hoạch phỏng vấn → shot list → kịch bản hai cột → kế hoạch sản xuất → checklist duyệt (12 mục). Xuất Markdown/JSON, lưu tối đa 20 bản chụp.

## Việc còn lại

- Viết bài cho M07 (cần tutorial thiết bị đã đối chiếu) và M10.
- Đối chiếu nguồn cho L01–L12 để chuyển sang `ready`.
- Phần pháp luật M02 sau khi tra văn bản chính thức còn hiệu lực.
