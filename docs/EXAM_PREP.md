# Ôn thi viên chức — Exam Studio V2 (16/12/2026)

Khu `/on-thi` của SanSan. Đề và tình huống **do SanSan biên soạn theo format công bố; không phải đề thật/đề chính thức**. Không sao chép gói đề thương mại, không gắn số điều khi chưa đối chiếu được.

## Format đã đối chiếu (thông báo VTC News 43-TB/VTC News ngày 10/12/2026 và Kế hoạch 26-KH/TNVN ngày 28/10/2026, đọc qua vov.gov.vn ngày 16/12/2026)

| Vòng | Nội dung | Ghi chú |
|---|---|---|
| 1 | Trắc nghiệm trên máy tính: Kiến thức chung 60 câu/60 phút; Tiếng Anh 60 câu/60 phút (nếu vị trí yêu cầu, trừ trường hợp miễn) | Đạt khi đúng ≥ 50% (30/60) **ở từng phần**; kết quả báo ngay, không phúc khảo vòng 1 |
| 2 | Thực hành **hoặc** viết + phỏng vấn | Viết 180′ (không kể chép đề); phỏng vấn 30′, chuẩn bị ≤ 15′; kết hợp: viết 70% + phỏng vấn 30%, mỗi bài ≥ 50; đạt ngưỡng ≠ trúng tuyển |

Không công bố: tỷ trọng câu theo chuyên đề, số câu đọc hiểu/điền từ, cấu trúc từng phần bài viết, giao diện phần mềm thi → ma trận dưới đây là **thiết kế luyện tập của SanSan** (`status: SANSAN_DESIGN`).

## Hồ sơ vị trí (Exam Profile)

VTC News: BTV hạng III (vòng 2: biên tập), PV hạng III (phóng viên), Chuyên viên tổng hợp (hợp đồng truyền thông/quảng cáo — chưa có đề cương). VOV: PV, BTV (phát thanh/đa nền tảng), Chuyên viên tổng hợp – bản quyền (chưa có đề cương). Vị trí khác (kỹ sư, kỹ thuật viên, kế toán): chỉ vòng 1 — **không áp đề phóng viên**. Mặc định "Ôn chung". SanSan không kết luận điều kiện dự tuyển hay miễn ngoại ngữ; miễn tiếng Anh chỉ áp dụng khi người dùng tự xác nhận.

## Ngân hàng câu hỏi (số thật, `node scripts/exam-audit.mjs`)

| | Tổng | VERIFIED | NEEDS_REVIEW | Đề cố định |
|---|---|---|---|---|
| Kiến thức chung | 315 | 314 | 1 (`law-TD-2`: chưa đối chiếu được "60 phút" với bản ký số NĐ 259) | KTC-01 … KTC-05 |
| Tiếng Anh | 300 | 300 | 0 | TA-01 … TA-05 |

Mỗi câu: ID ổn định, chủ đề, căn cứ (pháp luật), 4 phương án/1 đáp án, giải thích, trạng thái, độ khó 1–3 (ước lượng của người biên soạn, không phải số đo thống kê), loại nhận thức, phiên bản, `verifiedAt` (pháp luật), `groupId` cho bài đọc/điền từ. Câu NEEDS_REVIEW không vào đề tính điểm hay phiên luyện mới. Đáp án đúng không dài bất thường (kiểm tự động) và vị trí đáp án cân bằng.

## Ma trận đề mô phỏng

Kiến thức chung (60 câu):

| Nhóm | Chủ đề | Câu/đề | VERIFIED | Cần cho 5 đề | Đủ cho |
|---|---|---|---|---|---|
| Luật Viên chức 2025 | VC | 28 | 140 | 140 | 5 |
| Tuyển dụng & quy chế thi | TD, TT24 | 8 | 40 | 40 | 5 |
| Vị trí việc làm, đánh giá, kỷ luật | VT, DG, KL | 9 | 47 | 45 | 5 |
| Pháp luật báo chí | BC | 7 | 41 | 35 | 5 |
| Hiến pháp & tổ chức bộ máy | HP, CP | 5 | 28 | 25 | 5 |
| Chủ trương, đường lối & tổ chức ngành | NQ14, VOV | 3 | 18 | 15 | 5 |

Tiếng Anh (60 câu): Ngữ pháp 16 (80 câu → 5 đề) · Từ vựng 14 (70 → 5) · Nhận diện lỗi 8 (40 → 5) · Đọc hiểu 3 bài × 4 (15 bài, 60 câu → 5) · Điền từ 2 đoạn × 5 (10 đoạn, 50 câu → 5).

**Đã đủ 5 đề cố định/môn** (KTC-04/05, TA-04/05 sinh ngày 16/12/2026; đề 01–03 không đổi). Đợt bổ sung dùng: Luật Viên chức (văn bản HTML), Thông tư 24 (PDF ký số), trang hướng dẫn NĐ 232/233/234, **Luật Báo chí 126/2025 (OCR bản scan bằng Tesseract tiếng Việt, đã soát tay từng câu dùng)**, Hiến pháp VBHN, bài VOV.VN về QĐ 16. Thêm đề mới: chạy `node scripts/build-forms.mjs --date=YYYY-MM-DD` — script chỉ **thêm** đề, không sửa đề đã phát hành. "Đề luyện ngẫu nhiên" được ghi rõ, không phải đề độc lập.

## Vòng 2

6 đề tổng hợp 180′ (W06 chung; W08 BTV VTC; W09 PV; W10 phát thanh VOV; W11 chuyên viên tổng hợp; W12 bản quyền) có tài liệu, phần thi, điểm từng phần, rubric 100 và bài mẫu; 16 bài kỹ năng 15–45′; 24 câu phỏng vấn có gợi ý, tiêu chí Hội đồng thường chú ý và câu hỏi nối tiếp; rubric phỏng vấn 100 điểm (SanSan đề xuất). Tự chấm theo rubric là mặc định. **Chấm thử bằng AI (tùy chọn, tắt mặc định)**: Vercel Function `api/grade.ts` gọi Claude (`claude-opus-5-5`, structured output theo rubric của đề, có fallback phía máy chủ khi mô hình từ chối); khóa chỉ ở biến môi trường máy chủ `ANTHROPIC_API_KEY`, truy cập cần `SANSAN_GRADE_TOKEN` (≥ 12 ký tự) mà người học nhập ở Cài đặt; mỗi lần gửi đều hỏi đồng ý; giới hạn 20.000 ký tự; kết quả không lưu, chỉ điền vào ô tự chấm khi người học bấm. Chưa chấm AI cho phỏng vấn. Ghi âm: không làm.

## Học và thi thử

- **Học** (`/on-thi/kien-thuc`, `/tieng-anh`, `/luyen`): phản hồi ngay, giải thích, nguồn, lưu câu, thẻ ghi nhớ, luyện câu sai.
- **Thi thử** (`/on-thi/thi-thu` → `/phong-thi`): đủ 60 câu, đồng hồ theo hạn tuyệt đối, không gợi ý/đáp án trước khi nộp, autosave từng lựa chọn, đánh dấu, bảng 60 câu, tự nộp một lần khi hết giờ, chống nộp hai lần/hai tab, không mở lại bài đã nộp. Mô phỏng đủ vòng 1 = hai bài độc lập.

## Kiểm tra

`npm run build` · `npm test` · `npm run check:content` · `npm run check:exam` · `npm run check:contrast` · E2E: `npm run build && npx vite preview --port 4173` rồi `node scripts/e2e/qa.mjs` và `node scripts/e2e/update.mjs`. Kết quả đợt này: `docs/QA_REPORT.md`.
