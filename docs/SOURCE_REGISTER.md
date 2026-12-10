# Sổ đăng ký nguồn

Nguồn dữ liệu máy đọc: `src/content/sources.ts` (sổ này là bản tóm tắt cho người).

## Trạng thái hiện tại – đọc trước

**Chưa nguồn nào được mở và đối chiếu.** Trong phiên xây dựng (2026-12-10), môi trường làm việc không truy cập được bất kỳ tên miền nào dưới đây:

- `curl` qua proxy của môi trường: bị từ chối (HTTP 403, không có quy tắc cho phép tên miền).
- Công cụ đọc web: lỗi DNS hoặc từ chối với tất cả các trang (kể cả reutersagency.com, bbc.com).
- `npm run check:links` (Node fetch, không qua proxy): `ENOTFOUND` với 15/15 liên kết.

Hệ quả, theo đúng quy tắc của dự án:

- Mọi nguồn có `checkedAt: null`, `accessStatus: 'not-accessed'`.
- Mọi tham chiếu trong bài có `verified: false`.
- Cả 12 bài ở trạng thái `needs-source-review`; ứng dụng hiển thị **0 bài “sẵn sàng”** và ghi rõ lý do. Bài vẫn học được (đánh dấu “Có thể học”), nội dung dựa trên kiến thức nghề phổ biến và ví dụ ghi rõ “giả định”.
- Không có ngày xuất bản, tác giả, số trang, DOI hay giấy phép nào được điền.

## Danh sách

| ID | Nguồn | Loại | URL | Dùng cho | Chính sách sử dụng |
|---|---|---|---|---|---|
| S01 | Chương trình ĐH ngành Báo chí, chuyên ngành Báo truyền hình 2024 (Học viện Báo chí và Tuyên truyền) | Chương trình đào tạo | https://ajc.hcma.vn/nganhchuyen-nganh-dao-tao-dai-hoc/chuong-trinh-dao-tao-trinh-do-dai-hoc-nganh-bao-chi-chuyen-nganh-bao-truyen-hinh-nam-2024-13492.htm | Khung học phần, L01 | Chỉ tham chiếu cấu trúc |
| S02 | Ngành Báo chí (ĐH KHXH&NV – ĐHQG Hà Nội) | Chương trình đào tạo | https://ussh.vnu.edu.vn/vi/dao-tao/nganh-bao-chi/nganh-bao-chi-23783.html | L04, L06, L12 | Chỉ tham chiếu cấu trúc |
| S03 | Berkeley J282 Introduction to Video, Fall 2023 | Mô tả học phần | https://journalism.berkeley.edu/course-section/j282-introduction-to-video-section-1-fa23/ | L01, L07 | Link-out |
| S04 | Berkeley J283 Video Reporting and Storytelling, Spring 2025 | Mô tả học phần | https://journalism.berkeley.edu/course-section/j283-video-reporting-and-storytelling-sp25/ | L03, L05, L08 | Link-out |
| S05 | Columbia Journalism M.S. Degree | Chương trình đào tạo | https://journalism.columbia.edu/ms-degree | L03 | Link-out |
| S06 | Bournemouth MA Production Management | Chương trình đào tạo | https://www.bournemouth.ac.uk/study/courses/ma-production-management | L09, lộ trình quản lý | Link-out |
| S07 | Berkeley Advanced Media Institute – Tutorials | Hướng dẫn | https://multimedia.journalism.berkeley.edu/tutorials/ | L05, L07, L08, L12 | **Chỉ link-out** theo S08 |
| S08 | Berkeley – Content redistribution policy | Chính sách | https://multimedia.journalism.berkeley.edu/content_redistribution/ | Quy định cách dùng S07 | — |
| S09 | journalismcourses.org – All courses | Danh mục khóa học | https://journalismcourses.org/all-courses/ | Gợi ý học thêm | Link-out |
| S10 | ScreenSkills – Unscripted TV job profiles | Hồ sơ nghề | https://www.screenskills.com/job-profiles/browse/unscripted-tv/ | L02, L10, sơ đồ vai trò | Link-out |
| S11 | ScreenSkills – Floor manager | Hồ sơ nghề | https://www.screenskills.com/job-profiles/browse/unscripted-tv/floor-or-location/floor-manager/ | L02, L10 | Link-out |
| S12 | Reuters – Standards and values | Chuẩn mực nghề | https://reutersagency.com/about/standards-values/ | L04, L06, L11 | Link-out |
| X01 | Trường Cao đẳng Truyền hình | Cơ sở đào tạo | https://vtvcollege.vtv.vn/ | Tham khảo thêm | Link-out, không dùng logo |
| X02 | BBC Editorial Guidelines | Chuẩn mực nghề | https://www.bbc.com/editorialguidelines/guidelines | L04, L11 | Link-out |
| X03 | Văn bản pháp luật về báo chí hiện hành (cần tra cứu) | Văn bản pháp luật | https://vbpl.vn/ | M02 – phần pháp luật | Chưa có điều khoản nào được trích |

## Cách đối chiếu khi có mạng

1. Cho phép các tên miền trên trong cài đặt mạng của môi trường (hoặc làm trên máy cá nhân).
2. `npm run check:links` để biết liên kết nào còn sống (HTTP 200 **không** có nghĩa là đã kiểm chứng).
3. Mở từng trang, đối chiếu đúng nhận định mà bài học dựa vào (trường `supports` của từng tham chiếu).
4. Cập nhật trong `sources.ts`: `accessStatus: 'accessed'`, `checkedAt: 'YYYY-MM-DD'` (ngày thật đã mở). Đặt `verified: true` cho tham chiếu đã khớp.
5. Khi mọi tham chiếu chính của bài đã khớp, đổi `status` bài sang `ready` và tăng `version`. `npm test` sẽ chặn trường hợp `verified: true` trỏ tới nguồn chưa mở.
