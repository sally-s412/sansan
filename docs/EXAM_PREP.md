# Ôn thi viên chức — SanSan v1 (16/12/2026)

## Phạm vi và dữ liệu

Khu vực `/on-thi` là tính năng trong app SanSan hiện tại. Học theo 11 nhóm nguồn có câu hỏi; 10 nhóm nguồn đọc thêm. Tổng 122 câu kiến thức chung, 76 câu tiếng Anh, 7 đề viết (1 đề tổng hợp 180 phút), 6 câu phỏng vấn bổ trợ. Câu hỏi và tình huống giả định được viết riêng; không sao chép gói đề thương mại. Bộ câu hỏi không phải đề chính thức, không cam kết phủ mọi điều khoản hay trùng đề. Nội dung tiếng Anh mức tham khảo B1–B2, không phải xác nhận trình độ chính thức. Nếu hội đồng công bố đề cương mới, bổ sung và rà soát trước khi tăng ngân hàng.

Nguồn, trạng thái đối chiếu và URL ghi tại `src/content/exam/sources.ts`. Mỗi câu pháp luật có căn cứ trong trường reference, giải thích tự biên soạn và liên kết tới văn bản hoặc bài hướng dẫn chính thức. Văn bản có câu hỏi không có nghĩa mọi điều khoản đã được kiểm chứng. Những nguồn chỉ có danh mục không dùng để dự đoán đáp án. Quyết định 16-QĐ/TW đối chiếu bài công bố chính thức VOV. Các câu NĐ 233, 234, 232, 259 sử dụng điều khoản hoặc mục của bản hướng dẫn Chính phủ, không bịa số điều. TT 24/2026/TT-BNV đọc PDF Công báo/Chính phủ, cần chú ý chuyển tiếp. Đề thi vòng 1 mô phỏng 60 câu/60 phút, mốc 30/60 cho từng phần; các quy định về miễn ngoại ngữ, hình thức và thời gian vòng 2 phải đối chiếu với thông báo và hướng dẫn của hội đồng. Không có tự động theo dõi hiệu lực văn bản.

## Cách sử dụng
- Tổng quan, Học nhanh theo văn bản/chủ đề, luyện trắc nghiệm ngay hoặc đề 60 câu.
- Thứ tự câu và phương án trộn; đáp án ẩn trong chế độ thi; kết quả và nguồn sau nộp; luyện sai, lưu câu.
- Thi viết: đồng hồ đếm còn lại, bản nháp tự lưu, khóa khi nộp, dàn ý mẫu và điểm tự đánh giá theo tiêu chí 100. Không tự nhận là chấm AI hoặc giám khảo.
- Tiến độ nằm trong trường tùy chọn `examPrep` của AppData đã có; vẫn đọc được backup v1 cũ. Tự lưu, xuất/nhập bản sao lưu và reset toàn bộ theo cơ chế SanSan. Dữ liệu học chỉ nằm trên trình duyệt; lưu và khôi phục phụ thuộc IndexedDB. Bài thi đang làm có deadline tuyệt đối; quay lại sau hạn sẽ nộp/khóa bài.
- Đổi đề viết sẽ thay thế bản nháp cũ sau khi xác nhận. Lịch sử trắc nghiệm giữ 100 bài gần nhất, số liệu ôn từng câu được giữ riêng.

## Kiểm tra
`npm run build` (typecheck + Vite), `npm test` (test hiện có), `node scripts/exam-audit.mjs` (Node 24+, kiểm tra ID, 4 lựa chọn, giải thích, nguồn, điểm rubric, trộn câu, timer, backup v1 cũ/mới).


QA trình duyệt: sau khi build và chạy preview, dùng `node scripts/qa-exam.mjs http://127.0.0.1:4173 qa-shots/exam` (cần Playwright và Chromium; có thể đặt CHROMIUM_PATH). Kiểm thử chọn đáp án, lưu câu, reload bài đang làm, bài thi 60 câu, bài viết 180 phút, rubric và giao diện mobile/dark.
