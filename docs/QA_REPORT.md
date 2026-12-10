# Báo cáo QA

Ngày chạy: 2026-12-10. Môi trường: container Linux, Node 22, Chromium (Playwright) headless, bản build production (`vite build` + `vite preview`).

## Tóm tắt

| Kiểm tra | Lệnh | Kết quả |
|---|---|---|
| Kiểu TypeScript | `npx tsc -b` | Đạt, 0 lỗi |
| Build production | `npm run build` | Đạt. JS đầu ~477 kB (gzip ~148 kB), các trang tải theo route (2–17 kB mỗi trang) |
| Unit test + toàn vẹn nội dung | `npm test` | **35/35 đạt** (3 file) |
| QA trình duyệt end-to-end | `node scripts/qa.mjs` | **41/41 đạt** |
| Liên kết nguồn | `npm run check:links` | **0/15** phản hồi — môi trường không phân giải được tên miền (ENOTFOUND). Không phải lỗi liên kết đã xác nhận. |
| Tương phản màu | tính theo công thức WCAG 2.x | 23/23 cặp chính ≥ 4.5:1 sau khi sửa (xem dưới) |

## Unit test (`src/**/*.test.ts`)

- **Nội dung** (`content.test.ts`): `validateContent()` không lỗi (ID duy nhất, tham chiếu tồn tại, tiên quyết không vòng lặp, quiz 3–5 câu và đáp án hợp lệ, rubric/công cụ/vai trò/mẫu tồn tại, `verified` chỉ khi nguồn đã mở); đủ 12 học phần và 12 bài; **không bài nào “ready” khi chưa có nguồn đã kiểm chứng**; mọi `checkedAt` là null; ≥ 4 loại workflow, ≥ 3 tình huống; luồng trực tiếp không có bước dựng; thời lượng ước tính không đồng loạt.
- **Thư viện** (`lib.test.ts`): parse/cộng thời lượng (m:ss, h:mm:ss, “1p30”, mục thiếu/sai được báo, không tính là 0), so khung ±5 giây, front/back-time, ước tính âm tiết VO; lưu IndexedDB qua reload (fake-indexeddb); dữ liệu hỏng được giữ lại ở khóa riêng, không xóa; lỗi hết dung lượng có thông báo; import/export JSON kiểm tra schema/version, từ chối file sai, migrate từ v0; chống CSV injection; chấm quiz, tiến độ, lịch ôn; tìm kiếm không dấu.
- **Kế hoạch** (`plan.test.ts`): số ngày, cảnh báo lịch (kết thúc trước bắt đầu, sau ngày phát, bắt đầu trước việc phụ thuộc, phụ thuộc đã xóa), phát hiện vòng lặp, đường găng, ngân sách VND + dự phòng + dòng sai.

## QA trình duyệt (`scripts/qa.mjs`)

| # | Tiêu chí | Kết quả |
|---|---|---|
| 1a–c | Hôm nay không có tiến độ giả; chọn lộ trình; bỏ qua onboarding | Đạt |
| 2a–d | Bài học có nguồn đọc; nhãn “chờ đối chiếu nguồn”; quiz chấm + giải thích (4 câu); có điểm | Đạt |
| 3a–c | Ghi chú, bookmark, quiz/đã đọc còn sau reload | Đạt |
| 4a–d | Panel bước workflow có người làm/đầu vào/đầu ra; bài liên quan đúng; mở trang vai trò; luồng trực tiếp không có bước dựng | Đạt |
| 5, 5a–c | Tạo hồ sơ; sắp cảnh bằng nút, lưu qua reload; pitch còn sau reload; kịch bản ước tính thời lượng VO | Đạt |
| 6a–f | Rundown cộng đúng 1:30 + 1:45 = 3:15; báo vượt/thiếu; báo mục thiếu/sai định dạng; đổi thứ tự bằng bàn phím/nút | Đạt |
| 7a–b | Tình huống có hệ quả và debrief | Đạt |
| 8a–c | Xuất Markdown; JSON sai bị từ chối an toàn; import backup hợp lệ | Đạt |
| 9a–b | Tìm có dấu/không dấu (4/4); không có kết quả vẫn dùng được | Đạt |
| 10 | 390 / 768 / 1440 px × sáng / tối: không tràn ngang trên 9 trang chính, theme áp dụng; bottom nav 5 mục ở 390 px; Tab đầu tiên vào “Bỏ qua tới nội dung” | Đạt |
| — | Không lỗi runtime trong console | Đạt |

### Lỗi tìm thấy và đã sửa trong đợt QA

1. **Tràn ngang 105 px ở 390 px** trên mọi trang: cột grid `1fr` bị nới theo tên app không xuống dòng ở topbar. Sửa: `minmax(0, 1fr)`, topbar mobile hiện tên ngắn.
2. **Tab đầu tiên không vào skip link**: app tự focus `main` ngay lần tải đầu. Sửa: chỉ focus `main` khi đổi trang.
3. **Mất dữ liệu nếu reload ngay sau khi gõ** (thấy khi QA điền pitch rồi reload): giảm debounce lưu 350 → 200 ms, flush khi `pagehide`/`visibilitychange`. Rủi ro còn lại: thao tác trong ~200 ms trước khi trình duyệt bị đóng cứng có thể mất.
4. **Icon phóng to** (ô tìm kiếm sidebar, icon “+” trong nút ở trạng thái trống) — phát hiện khi xem ảnh chụp, test tự động không bắt được. Sửa: kích thước icon mặc định 1.2em, giới hạn quy tắc trạng thái trống.
5. **Bảng rundown desktop bị ép cột** (chữ trong ô chọn bị cắt). Sửa: độ rộng tối thiểu theo cột; bảng cuộn ngang trong vùng riêng.
6. **Tương phản**: chữ sapphire trên nền `--accent-soft` (nút bật) chỉ 4.3:1. Sửa: dùng `--accent-strong` (5.8:1). Chú thích số đo trong `tokens.css` được cập nhật theo số tính lại.

## Tương phản (WCAG, chữ thường cần ≥ 4.5:1)

| Theme | Cặp | Tỉ lệ |
|---|---|---|
| Sáng | ink / bg | 14.6 |
| Sáng | ink-2 / bg | 8.2 |
| Sáng | ink-3 / bg | 5.3 |
| Sáng | accent / surface | 5.0 |
| Sáng | accent / bg | 4.7 |
| Sáng | accent-strong / accent-soft | 5.8 |
| Sáng | trắng / accent (nút chính) | 5.0 |
| Sáng | positive / positive-soft | 4.5 |
| Sáng | review / review-soft | 5.7 |
| Sáng | danger / danger-soft | 5.6 |
| Tối | ink / bg | 15.4 |
| Tối | ink-3 / bg | 7.0 |
| Tối | accent / bg | 7.9 |
| Tối | accent / accent-soft | 5.8 |
| Tối | bg / accent (nút chính) | 7.9 |
| Tối | positive / positive-soft | 7.4 |
| Tối | review / review-soft | 7.6 |
| Tối | danger / danger-soft | 6.8 |

## Chưa kiểm tra / giới hạn

- **Nguồn**: không mở được trang nào (xem `SOURCE_REGISTER.md`) → 0 bài “sẵn sàng”.
- Không kiểm tra bằng trình đọc màn hình thật (NVDA/VoiceOver); chỉ kiểm tra cấu trúc (skip link, nhãn, focus, `aria-live`, `<dialog>`).
- Không chạy Lighthouse/axe tự động.
- Không thử trên Safari/iOS và Firefox thật; chỉ Chromium. Thiết bị có tai thỏ: dùng `env(safe-area-inset-*)` nhưng chưa thử trên máy thật.
- Kéo-thả chuột chỉ thử thủ công qua code; QA tự động dùng nút ↑/↓ và bàn phím.
- Hết dung lượng / IndexedDB bị chặn: kiểm tra bằng unit test với lỗi giả lập, chưa thử ở chế độ riêng tư của từng trình duyệt.

## Chạy lại

```bash
npm run build
npx vite preview --port 4173 &
node scripts/qa.mjs http://localhost:4173 ./qa-shots
npm test
```
