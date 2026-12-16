# Migration & rollback — Exam Studio V2

## Dữ liệu người học

- `SCHEMA_VERSION` **giữ nguyên = 1**. Mọi trường mới đều **tùy chọn** và chỉ nằm trong `examPrep`:
  - `examPrep.profile` — hồ sơ ôn thi (vị trí, ngày thi hoặc `null` = chưa xác định, miễn tiếng Anh `true/null`).
  - `examPrep.active.kind | formId | flagged | round1Id` — loại phiên (study/mock/random/review), mã đề, câu đánh dấu, nhóm mô phỏng đủ vòng 1.
  - `examPrep.attempts[].kind | formId | startedAt | submittedBy | round1Id`.
  - `examPrep.interviews[]` — lượt phỏng vấn mô phỏng; `examPrep.round2` — điểm cho máy tính vòng 2.
- Lý do không tăng version: bản app trước (v1) từ chối dữ liệu có `schemaVersion` lớn hơn và **cất dữ liệu sang khóa "app-data-unreadable", mở app với dữ liệu trống**. Giữ version 1 + trường tùy chọn giúp **rollback không mất dữ liệu**: bản cũ bỏ qua trường lạ và vẫn đọc được tiến độ, lịch sử, bài viết.
- Bản sao lưu cũ (không có trường mới) khôi phục được — có test `src/lib/exam.test.ts` ("bản sao lưu cũ…").
- Phiên thi của bản cũ (không có `kind`) được hiểu theo `mode`: `exam` → thi thử, `practice` → luyện tập (`sessionKind()`).

## Ngân hàng câu hỏi

- ID câu cũ giữ nguyên (`law-VC-1`…). Câu v2 dùng số thứ tự tiếp theo. Câu NEEDS_REVIEW (`law-TD-2`) vẫn hiển thị trong lịch sử cũ nhưng không vào đề tính điểm hay phiên luyện mới.
- 13 câu v1 được viết lại phương án nhiễu (đáp án đúng không đổi) để bỏ gợi ý độ dài; `law-NQ14-3` đổi phương án nhiễu tương tự.
- Đề cố định (`forms.generated.ts`) chỉ được **thêm**, không sửa đề đã phát hành (`scripts/build-forms.mjs`), để kết quả cũ vẫn so sánh được.

## Route

Tất cả route cũ vẫn hoạt động: `/`, `/lo-trinh`, `/toa-soan`, `/thuc-hanh/*`, `/so-tay/*`, `/cai-dat`, `/on-thi`, `/on-thi/kien-thuc`, `/on-thi/tieng-anh`, `/on-thi/luyen`, `/on-thi/ket-qua/:id`, `/on-thi/on-lai`, `/on-thi/nguon`, `/on-thi/thi-viet/:id`. `/on-thi/thi-viet` chuyển hướng tới `/on-thi/vong-2`.

## PWA & rollback

- Service worker mới (`/sw.js`) không tự kích hoạt; cache theo phiên bản `sansan-<hash>`, cache cũ bị xóa khi bản mới kích hoạt.
- **Rollback**: deploy lại commit trước trên Vercel. Bản cũ không có `/sw.js` → trình duyệt nhận 404 khi kiểm tra cập nhật SW, SW hiện tại **vẫn tiếp tục phục vụ cache cũ** cho tới khi gỡ. Để gỡ hẳn SW khi rollback, deploy một `/sw.js` "kill switch":
  ```js
  self.addEventListener('install', () => self.skipWaiting())
  self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) await caches.delete(k); await self.registration.unregister(); for (const c of await self.clients.matchAll()) c.navigate(c.url) })()))
  ```
  Điều hướng dùng "mạng trước" nên khi có mạng, HTML luôn lấy từ bản đang deploy.
- `vercel.json`: thêm header `no-cache` cho `/sw.js` và manifest, `immutable` cho `/assets/*`; rewrite SPA loại trừ tài nguyên tĩnh để chunk thiếu trả 404 thay vì HTML.
