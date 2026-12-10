# SanSan – Journalism & Broadcast Studio · Product brief

## Người học

SanSan là người đi làm, tự học báo chí – truyền hình theo hướng **sản xuất và quản lý dự án**, không chỉ hướng phóng viên. Học theo phiên ngắn (15–45 phút), trên cả điện thoại lẫn máy tính, không có giảng viên kèm.

## Vấn đề

Tài liệu nghề báo – truyền hình rải rác giữa chương trình đào tạo đại học, mô tả học phần, hồ sơ nghề nghiệp và chuẩn mực tòa soạn. Người tự học khó biết học gì trước, ai làm gì trong tòa soạn, và làm sao biến kiến thức thành sản phẩm có thể duyệt (pitch, bảng dữ kiện, kịch bản, rundown, kế hoạch sản xuất).

## Mục tiêu sản phẩm

1. Một lộ trình có thứ tự (12 học phần, điều kiện tiên quyết rõ ràng) với 12 bài ưu tiên học được ngay.
2. Hiểu tổ chức tòa soạn qua sơ đồ vai trò và 4 luồng công việc (tin, tọa đàm, trực tiếp, số).
3. Thực hành bằng công cụ thật: pitch, bảng xác minh, kế hoạch phỏng vấn, shot list, kịch bản hai cột, rundown, kế hoạch sản xuất có ngân sách VND.
4. Sản phẩm cuối: **hồ sơ sản xuất phóng sự 3 phút** xuất được Markdown/JSON.
5. Trung thực về độ tin cậy: bài chưa đối chiếu nguồn không được tính là “sẵn sàng”.

## Không làm (trong phiên bản này)

- Không có tài khoản, máy chủ hay đồng bộ đám mây: dữ liệu ở trình duyệt (IndexedDB), sao lưu bằng file JSON.
- Không có AI bắt buộc; không yêu cầu API key; không nhúng key vào frontend.
- Không xuất PDF (chỉ in trình duyệt, Markdown, JSON, CSV).
- Không có điểm số giả, chuỗi ngày học (streak) hay huy hiệu.
- Không khẳng định điều luật Việt Nam khi chưa tra được văn bản chính thức còn hiệu lực.
- Không dùng logo trường, đài hay hãng tin.

## Thước đo thành công (tự đánh giá)

- Hoàn thành hồ sơ phóng sự 3 phút với checklist duyệt đạt.
- Quiz mỗi bài ≥ 70% sau lần ôn.
- Rundown mẫu cân thời lượng đúng khung.

## Ràng buộc kỹ thuật

React + TypeScript + Vite, React Router, CSS variables. Chạy hoàn toàn phía client, host tĩnh (cần cấu hình fallback SPA). Xem `README.md`.
