# Báo cáo QA — Exam Studio V2 + PWA

Ngày chạy: **2026-12-16**. Môi trường: container Linux, Node 22, Chromium headless (Playwright), bản build production (`vite build` + `vite preview`, có service worker thật).

> **Chưa xác nhận trên thiết bị iOS thật.** Không có iPhone/iPad và không có WebKit trong môi trường này; hành vi "Thêm vào Màn hình chính", lưu trữ của Safari và safe-area chỉ được kiểm bằng giả lập viewport Chromium.

## Tóm tắt

| Kiểm tra | Lệnh | Kết quả |
|---|---|---|
| Kiểu TypeScript | `npx tsc -b` | **PASS** (0 lỗi) |
| Build production | `npm run build` | **PASS** (JS đầu ~496 kB; trang Ôn thi tải theo route ~298 kB; `sw.js` sinh tự động, precache 44 tệp) |
| Unit test | `npm test` | **PASS 57/57** (4 file; mới: `exam.test.ts` 22 test chấm điểm/ngưỡng/đề cố định/schema) |
| Toàn vẹn nội dung học viện | `npm run check:content` | **PASS 7/7** |
| Audit ngân hàng đề | `npm run check:exam` | **PASS** — 205 câu KTC (204 VERIFIED, 1 NEEDS_REVIEW), 180 câu TA, 6 đề cố định, 22 bài viết, 24 câu phỏng vấn; không câu NEEDS_REVIEW trong đề; không gợi ý độ dài đáp án; tổng điểm/thời lượng bài viết hợp lệ |
| Tương phản màu | `npm run check:contrast` | **PASS 30/30** cặp (sáng + tối, WCAG 2.x) |
| E2E V2 | `node scripts/e2e/qa.mjs` | **PASS 409 · FAIL 0 · NOT RUN 1** (WebKit) |
| Cập nhật service worker | `node scripts/e2e/update.mjs` | **PASS 5/5** |
| Hồi quy học viện (bộ cũ) | `node scripts/qa.mjs` | **PASS 41/41** |
| Liên kết nguồn | `npm run check:links` | **NOT RUN thực chất** — 0/15 phản hồi do container không phân giải tên miền ngoài allowlist; không phải lỗi liên kết đã xác nhận |
| WebKit (Safari engine) | trong `e2e/qa.mjs` | **NOT RUN** — không có binary WebKit |
| Thiết bị iOS thật | — | **NOT RUN** |
| Deploy production | Vercel | **NOT RUN** — xem "Chưa hoàn thành" |

## E2E V2 (`scripts/e2e/qa.mjs`)

- **Bố cục**: 20 route × 5 chiều rộng (360, 390, 430, 768, 1440 px) × sáng/tối: không tràn ngang, có `h1`, theme áp dụng đúng; bottom nav ≤ 5 mục ở ≤ 900 px; không lỗi JS. Vùng chạm ≥ 44 px trên Trang chủ, Ôn thi, Thi thử.
- **Phòng thi (390 px)**: ẩn chrome (focus mode); đồng hồ bắt đầu 60:00; không lộ đáp án trước khi nộp; reload giữ câu hiện tại và đáp án; bottom sheet 60 câu có nhãn trả lời/đánh dấu; nhảy câu; hộp xác nhận báo số câu chưa làm; kết quả có ngưỡng 30/60; không mở lại bài đã nộp.
- **Desktop 1440**: bảng câu hỏi cố định bên phải.
- **Hết giờ** (đồng hồ giả lập): tự nộp đúng một lần (`submittedBy: timeout`); mở lại app sau hạn → tự nộp và chuyển tới kết quả.
- **Hai tab**: tab B thấy cùng phiên; khi tab A nộp, tab B tự rời phòng thi; chỉ một kết quả.
- **Học**: phản hồi có nhãn chữ (không chỉ màu), đáp án đúng có nhãn.
- **Vòng 2**: bài viết tự lưu qua reload, đếm chữ.
- **PWA**: manifest đủ trường; 4 icon PNG; apple-touch-icon; không chặn zoom; SW điều khiển trang; **offline**: mở deep link `/on-thi/thi-thu`, hiện nhãn "Ngoại tuyến", vào phòng thi được.
- **Bàn phím**: phím 2 / F / → trong phòng thi.

## Cập nhật SW (`scripts/e2e/update.mjs`)

Đang thi: không hiện banner cập nhật → sau khi nộp: hiện "Có phiên bản mới" → bấm Cập nhật: tải lại → chỉ còn cache bản mới → dữ liệu học tập giữ nguyên.

## Lỗi tìm thấy và đã sửa trong đợt V2

1. **Trang tự tải lại ở lần mở đầu tiên** (phát hiện bởi bộ hồi quy cũ): `clients.claim()` của SW phát `controllerchange` → app reload, có thể cắt ngang người đang làm bài. Sửa: chỉ reload khi người dùng đã bấm "Cập nhật".
2. **Deep link offline không mở được**: request module có header `Origin` → `Vary` làm trượt cache. Sửa: `ignoreVary: true`; thêm `index.html` vào precache.
3. **Đua giữa nộp bài và điều hướng**: nộp hai lần/kết quả trống ở tab thứ hai. Sửa: `finish()` idempotent theo id phiên, cờ `done`, đồng bộ đa tab bằng BroadcastChannel.
4. **Đồng hồ hiện "1:00:00"** thay vì "60:00". Sửa `formatClock`.
5. **Gợi ý độ dài đáp án** ở câu NQ14-3. Sửa phương án nhiễu.
6. **Footer phòng thi chật ở 360 px**: chuyển nút bảng câu hỏi lên header; thêm nhãn truy cập "Câu trước/Câu tiếp".
7. Tên app/phím tắt trong sidebar bị cắt; tiêu đề hồ sơ lặp "Ôn chung · Ôn chung".

## Ảnh chụp

Trước: `before/`; sau: `after/` (35 ảnh: 390/1440 × sáng/tối cho 7 trang chính, phòng thi 390/1440, bottom sheet, xác nhận nộp, kết quả, luyện tập, trình soạn bài viết, phòng thi offline) — lưu trong scratchpad của phiên, không commit vào repo.

## Chưa hoàn thành / rủi ro còn lại

- Chấm AI vòng 2: đã có code + unit test với API giả lập và E2E giao diện với route giả lập; **chưa chạy thật với khóa API** (môi trường này không có khóa). Chưa chấm AI phỏng vấn; không giới hạn lượt theo người dùng (chỉ có mã truy cập chung).
- Không đồng bộ đám mây; dữ liệu nằm trên thiết bị — cần sao lưu JSON định kỳ (`docs/HUONG_DAN_CAI_DAT.md`).
- Chưa kiểm WebKit/iOS thật (chưa xác nhận trên thiết bị iOS thật).

---

## Phụ lục: đợt QA 2026-12-10 (học viện v1)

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

## Đợt 2 — đủ 5 đề/môn + chấm AI (16/12/2026, nhánh `feat/exam-v2-backlog`)

| Hạng mục | Lệnh | Kết quả |
|---|---|---|
| Type check | `npx tsc -b` (nay gồm cả `api/`) | **PASS** |
| Build | `npm run build` | **PASS** (SDK Anthropic không nằm trong bundle trình duyệt) |
| Unit test | `npm test` | **PASS 63/63** (thêm 6 test `api/_lib/grade-core.test.ts`: tắt khi thiếu env, sai mã → 401 không gọi API, bắt buộc đồng ý, giới hạn kích thước, kẹp điểm/bù tiêu chí, xử lý từ chối) |
| Nội dung | `npm run check:content` | **PASS** |
| Audit đề | `npm run check:exam` | **PASS** — 315 câu KTC (314 VERIFIED, 1 NEEDS_REVIEW), 300 câu TA, 10 đề cố định (KTC-01…05, TA-01…05), đề 01–03 giữ nguyên byte |
| Tương phản | `npm run check:contrast` | **PASS** |
| E2E V2 | `node scripts/e2e/qa.mjs` | **PASS 409 · FAIL 0 · NOT RUN 1** (WebKit). Đã sửa test chập chờn "mở lại sau hạn" (ngủ 500 ms → chờ điều hướng); trước khi sửa: 1/3 lần đạt |
| Cập nhật PWA | `node scripts/e2e/update.mjs` | **PASS 5/5** |
| Hồi quy | `node scripts/qa.mjs` | **PASS 41/41** |
| E2E chấm AI (route giả lập, 390px) | script tạm trong scratchpad | **PASS 6/6**: lưu mã, kiểm tra máy chủ, hỏi đồng ý trước khi gửi, gửi đúng mã/rubric/bài, hiện điểm, điền vào ô tự chấm, ẩn khi máy chủ tắt |
| Chấm AI với khóa thật | — | **NOT RUN** (không có khóa trong môi trường) |
| WebKit / iPhone thật | — | **NOT RUN** — chưa xác nhận trên thiết bị iOS thật |

## Đợt 3 — giao diện "Sóng tươi" + đồng bộ thiết bị (17/12/2026, bản build cục bộ)
| Kiểm tra | Kết quả |
|---|---|
| `tsc -b` | PASS |
| `npm test` (73 test, gồm 6 test API đồng bộ + 4 test mã hóa/xung đột) | PASS |
| check:content / check:exam | PASS |
| check:contrast (38 cặp màu, sáng + tối) | PASS |
| Hồi quy `scripts/qa.mjs` 41/41, `update.mjs` 5/5 | PASS |
| E2E `scripts/e2e/qa.mjs` Chromium (3 lần liên tiếp) | PASS 409 / FAIL 0 / NOT RUN 1 (WebKit) |
| Đồng bộ 2 trình duyệt (API giả lập): tạo mã, máy chủ chỉ nhận bản mã, A đẩy → B nhận, xung đột, giải quyết, ngắt | PASS 7/7 |
| Đồng bộ với Upstash Redis thật trên production | NOT RUN — cần kết nối Redis trên Vercel |
| iPhone/Safari thật | NOT RUN — chưa xác nhận trên thiết bị iOS thật |
