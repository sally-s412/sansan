# SanSan — Exam Studio V2 & PWA (16/12/2026)

Thay đổi theo route. Không route cũ nào bị xóa; dữ liệu học tập cũ giữ nguyên (xem `MIGRATION.md`).

## Toàn ứng dụng
- Kiến trúc thông tin 5 điểm: **Trang chủ · Học viện · Ôn thi · Studio · Cá nhân** (trước: 6 mục Hôm nay/Lộ trình/Tòa soạn/Thực hành/Ôn thi/Sổ tay). Route cũ được gán vào nhóm mới.
- Desktop: sidebar thu gọn được (nhớ lựa chọn), trạng thái lưu + nhãn ngoại tuyến ở chân sidebar. Mobile: header gọn hiển thị tên khu, bottom bar 5 mục, tôn trọng safe-area, ẩn khi bàn phím mở.
- Design token mới (ivory/porcelain + navy, cobalt, teal; dark deep navy), kiểm tương phản tự động (`scripts/contrast-check.mjs`).
- PWA: `manifest.webmanifest`, icon PNG 192/512/maskable, `apple-touch-icon` 180, meta iOS, service worker tự sinh khi build (precache app shell + chunk + font + icon, cache theo phiên bản, điều hướng "mạng trước" rơi về shell offline), banner "Có phiên bản mới" chỉ hiện khi không có bài đang tính giờ, nhãn Ngoại tuyến, đồng bộ nhiều tab (BroadcastChannel).

## `/` Trang chủ
- Hai thẻ "tiếp tục": Học viện (bài tiếp theo thật) và Ôn thi (bài đang làm / lần gần nhất / ngày thi người dùng nhập hoặc "chưa xác định"). Chỉ một CTA chính.
- Gợi ý cài app (ẩn khi đã chạy standalone). Phần mục tiêu, ôn tập, thực hành, hồ sơ học tập thật giữ nguyên.

## `/hoc-vien` (mới)
- Bài tiếp theo, lối vào Lộ trình và Bản đồ tòa soạn, danh sách 12 học phần với tiến độ thật.

## `/on-thi` Ôn thi
- **Tổng quan**: hồ sơ ôn thi (cơ quan + vị trí), CTA Thi thử / Tiếp tục học, 3 nhóm (V1 Kiến thức chung, V1 Tiếng Anh, V2 Nghiệp vụ), kết quả gần đây, format đã công bố.
- **`/on-thi/ho-so`** (mới): chọn vị trí VTC News (BTV III, PV III, Chuyên viên tổng hợp), VOV (PV, BTV, Chuyên viên bản quyền), vị trí khác (chỉ vòng 1), ôn chung; ngày thi; miễn tiếng Anh do người dùng xác nhận.
- **`/on-thi/kien-thuc`, `/tieng-anh`**: luyện nhanh, câu chưa làm, câu sai, thẻ ghi nhớ; chủ đề có tiến độ và nhãn "Ưu tiên cho vị trí". Bài đọc/điền từ luôn lấy trọn nhóm.
- **`/on-thi/luyen`**: chế độ Học — phản hồi ngay, đúng/sai có nhãn, giải thích, nguồn.
- **`/on-thi/thi-thu`** (mới): sảnh thi — hướng dẫn, 3 đề cố định mỗi môn, đề luyện ngẫu nhiên (ghi rõ), mô phỏng đủ vòng 1 (hai bài độc lập).
- **`/on-thi/phong-thi`** (mới): phòng thi toàn màn hình; đồng hồ theo hạn tuyệt đối; autosave từng lựa chọn; đánh dấu; bảng 60 câu (panel desktop / bottom sheet mobile); bài đọc 2 cột; hộp xác nhận nộp nêu số câu bỏ trống; tự nộp một lần khi hết giờ hoặc khi mở lại sau hạn; không mở lại bài đã nộp; phím tắt 1–4/A–D, ←/→, F.
- **`/on-thi/ket-qua/:id`**: đúng/sai/bỏ trống, thời gian, đạt/chưa đạt ngưỡng mô phỏng (≥ 30/60 mỗi phần), theo chủ đề, so với các lần gần đây, xem lại có giải thích, luyện lại câu sai, kết quả mô phỏng đủ vòng 1.
- **`/on-thi/lich-su`** (mới), **`/on-thi/on-lai`**: câu sai theo môn, câu đã lưu.
- **`/on-thi/vong-2`** (mới; `/thi-viet` chuyển hướng tới đây): lọc theo vị trí, 6 đề tổng hợp 180′, 16 bài kỹ năng, phỏng vấn, máy tính điểm 70/30.
- **`/on-thi/thi-viet/:id`**: Writing Studio — desktop chia đôi, mobile tab Đề bài/Bài làm, đồng hồ, tự lưu, đếm chữ, xuất .md/.txt, in/PDF, tự chấm rubric, bài mẫu sau khi nộp, làm lại.
- **`/on-thi/phong-van`, `/phong-van/:id`** (mới): Interview Studio — 15′ chuẩn bị, 30′ trả lời bằng văn bản (không ghi âm), rubric 100 điểm tự chấm, ngân hàng 24 câu có tiêu chí và câu hỏi nối tiếp.
- **`/on-thi/nguon`**: thông báo tuyển dụng, ma trận đề với số câu đã đối chiếu thật, câu NEEDS_REVIEW, nguồn.

## `/ca-nhan` (mới), `/ca-nhan/cai-app` (mới)
- Lối vào Sổ tay, lịch sử, câu đã lưu, bài viết, hồ sơ ôn thi, cài app, cài đặt; sao lưu nhanh.
- Hướng dẫn cài iOS/Android, kiểm tra sẵn sàng offline, xin lưu trữ bền vững, hướng dẫn chuyển dữ liệu Safari ↔ app.

## Học liệu
- Kiến thức chung: 122 → **205 câu** (204 VERIFIED, 1 NEEDS_REVIEW), thêm 83 câu đối chiếu toàn văn Luật Viên chức 129/2025 và bài hướng dẫn chính thức NĐ 259/233/234/232.
- Tiếng Anh: 76 → **180 câu**, thêm dạng nhận diện lỗi sai, 5 bài đọc, 4 đoạn điền từ.
- Mỗi câu có trạng thái, độ khó, loại nhận thức, phiên bản, groupId cho bài đọc; 53 câu đã sửa gợi ý độ dài đáp án.
- Vòng 2: 7 → 22 đề (6 tổng hợp 180′, 16 kỹ năng), 6 → 24 câu phỏng vấn.

## Kiểm thử & công cụ
- `src/lib/exam.test.ts` (22 test mới), `scripts/exam-audit.mjs` mở rộng, `scripts/e2e/qa.mjs` (E2E nhiều kích thước, sáng/tối, luồng thi, hết giờ, hai tab, offline), `scripts/contrast-check.mjs`, `scripts/make-icons.mjs`, `scripts/build-forms.mjs`.
- `scripts/qa-exam.mjs` (QA của giao diện ôn thi cũ) được thay bằng `scripts/e2e/qa.mjs`.

## Đợt 2 (16/12/2026)
- Ngân hàng đề: Kiến thức chung 205 → **315** câu (+110: Luật Viên chức, TT24, NĐ 232/233/234, Luật Báo chí 126/2025 qua OCR đã soát, Hiến pháp, QĐ 16 về VOV); Tiếng Anh 180 → **300** câu (+6 bài đọc, +4 đoạn điền từ). Thêm đề cố định **KTC-04, KTC-05, TA-04, TA-05** (đề cũ không đổi).
- Vòng 2: **chấm thử bằng AI** tùy chọn qua `/api/grade` (Vercel Function, khóa chỉ ở máy chủ, cần mã truy cập, hỏi đồng ý mỗi lần, kết quả không lưu). Cài đặt có ô nhập mã và nút kiểm tra máy chủ.
- `vercel.json`: rewrite SPA loại trừ `/api/`; service worker bỏ qua `/api/`.

## Đợt 3 — giao diện "Sóng tươi" và đồng bộ thiết bị (17/12/2026)
- Giao diện: bảng màu mới (nền trắng bạc hà, teal cho hành động, cam cho thi thử/năng lượng), logo/icon PWA mới, nút bo tròn, thẻ bo 20–28px, bỏ nhãn chữ in hoa toàn app.
- Trang chủ dựng lại: một ô "Việc tiếp theo" lớn (có họa tiết sóng phát thanh), 4 lối tắt (Thi thử, Ôn câu sai, Học viện, Viết vòng 2), tiến độ gọn; bỏ khối cảnh báo dài (còn một dòng dẫn tới sổ nguồn).
- Ôn thi và Học viện: ô "Việc tiếp theo" lên đầu; hồ sơ ôn thi chuyển xuống dưới.
- Đồng bộ giữa thiết bị bằng mã riêng tư, mã hóa đầu-cuối (`/api/sync`, Upstash Redis). Cài đặt có mục tạo mã/nhập mã/xử lý xung đột/ngắt đồng bộ; Cá nhân có lối vào "Đồng bộ thiết bị".
- Sửa lỗi: mở app nguội sau khi bài thi đã hết giờ có thể không tự nộp (kiểm tra chạy trước khi dữ liệu nạp xong); thay đổi trong 200 ms cuối trước khi đóng app được ghi ngay; thanh trên cùng trên điện thoại bị kéo cao ở trang ít nội dung.
