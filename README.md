# SanSan – Journalism & Broadcast Studio

Ứng dụng web tự học nghiệp vụ báo chí – truyền hình bằng tiếng Việt, theo hướng **sản xuất và quản lý dự án**: ai làm gì trong tòa soạn, đầu vào – đầu ra của từng bước, ai duyệt, và tự tay làm hồ sơ sản xuất một phóng sự 3 phút.

Chạy hoàn toàn trên trình duyệt. Không cần tài khoản, máy chủ hay API key.

## Có gì

- **Hôm nay** – bài gợi ý tiếp theo, việc ôn đến hạn (có ghi rõ quy tắc), hồ sơ đang làm. Không có điểm hay chuỗi ngày giả.
- **Lộ trình** – 12 học phần, 4 lộ trình (tổng quan, phóng viên/biên tập, sản xuất truyền hình, quản lý sản xuất). 12 bài ưu tiên có mục tiêu, kiến thức, thuật ngữ, ví dụ phân tích, lỗi thường gặp, quiz có giải thích, bài tập có rubric và bài mẫu.
- **Tòa soạn** – 14 vai trò, 4 luồng công việc (tin, tọa đàm, trực tiếp, số) với chi tiết từng bước.
- **Thực hành** – pitch, bảng dữ kiện/xác minh, kế hoạch phỏng vấn, shot list + kịch bản hai cột, rundown (tự cộng, front/back-time, CSV), kế hoạch sản xuất (lịch, phụ thuộc, rủi ro, ngân sách VND), 3 tình huống mô phỏng, hồ sơ capstone xuất Markdown/JSON.
- **Ôn thi viên chức** – 122 câu kiến thức chung từ các nguồn đối chiếu, 76 câu tiếng Anh, 7 đề luyện viết, 6 câu phỏng vấn; thi thử 60 phút, ôn câu sai/đã lưu, tự lưu bài viết và rubric. Xem [tài liệu ôn thi](docs/EXAM_PREP.md).
- **Sổ tay** – ghi chú, bài đã lưu, thuật ngữ, bài làm, nguồn.
- Tìm kiếm toàn cục (Ctrl/Cmd + K hoặc `/`), gõ không dấu vẫn tìm được.
- Giao diện sáng/tối, dùng được bằng bàn phím, bottom nav trên điện thoại.

> **Về nguồn:** trong đợt xây dựng này không truy cập được trang nguồn nào, nên cả 12 bài đang ở trạng thái **“chờ đối chiếu nguồn”** và ứng dụng ghi 0 bài “sẵn sàng”. Bài vẫn học được; ví dụ là tình huống giả định. Xem `docs/SOURCE_REGISTER.md`.

## Chạy

Yêu cầu Node 20+.

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # kiểm tra kiểu + build vào dist/
npm run preview      # chạy bản build
npm test             # unit test + kiểm tra toàn vẹn nội dung
npm run check:content
npm run check:links  # thử truy cập URL nguồn (chỉ báo cáo)
```

QA trình duyệt (cần Playwright + Chromium):

```bash
npm run build && npx vite preview --port 4173 &
node scripts/qa.mjs http://localhost:4173 ./qa-shots
```

## Triển khai

Build ra `dist/` là site tĩnh. Vì dùng `BrowserRouter`, host cần trả `index.html` cho mọi đường dẫn:

- Netlify / Cloudflare Pages: `public/_redirects` đã có (`/*  /index.html  200`).
- Vercel: `vercel.json` đã có rewrite.
- Nginx: `try_files $uri /index.html;`
- Triển khai ở thư mục con: đổi `base` trong `vite.config.ts`.

## Dữ liệu người học

- Bài làm, ghi chú, tiến độ, hồ sơ: **IndexedDB** của trình duyệt (khóa `app-data`, có `schemaVersion`). Nếu IndexedDB không dùng được (chế độ riêng tư, bị chặn), app chạy bằng bộ nhớ tạm và cảnh báo rằng dữ liệu sẽ mất khi đóng tab.
- Tùy chọn giao diện: `localStorage` (`sansan.theme`).
- Tự lưu sau ~200 ms, hiển thị trạng thái lưu.
- **Sao lưu/khôi phục**: Cài đặt → xuất bản sao lưu (JSON). File nhập được kiểm tra `app`, `schemaVersion` và cấu trúc trước khi ghi đè (có hỏi xác nhận). Dữ liệu đọc không được sẽ được giữ ở khóa `app-data-unreadable` thay vì bị xóa.
- Dữ liệu chỉ nằm trên máy này; xóa dữ liệu trình duyệt là mất. Hãy sao lưu định kỳ.

## Cấu trúc

```
src/
  config/brand.ts         tên, khẩu hiệu, tuyên bố miễn trừ
  content/                nội dung tĩnh (TypeScript, có kiểu)
    sources.ts            sổ nguồn – checkedAt chỉ điền khi đã mở trang
    modules.ts            12 học phần
    lessons/part1-3.ts    12 bài
    roles.ts, workflows.ts, scenarios.ts, catalog.ts (lộ trình, rubric, mẫu, thuật ngữ)
    validate.ts           kiểm tra toàn vẹn nội dung
  lib/
    schema.ts             kiểu dữ liệu người học, kiểm tra import, migration
    db.ts, store.ts       IndexedDB + store (useSyncExternalStore), tự lưu
    actions.ts            mọi thao tác ghi
    timing.ts, plan.ts    thời lượng, rundown, lịch, ngân sách
    progress.ts           chấm quiz, lịch ôn, gợi ý bài tiếp
    search.ts, text.ts    tìm kiếm không dấu, định dạng
    exporters.ts          JSON, Markdown, CSV
  components/             UI dùng chung (dialog, toast, tabs, RowList…)
  pages/                  các trang; pages/practice/ là công cụ thực hành; pages/exam/ là Exam Studio
  content/exam/           ngân hàng câu hỏi, hồ sơ vị trí, blueprint, đề cố định, đề vòng 2
  lib/examState.ts, examActions.ts, examScoring.ts   phiên thi, nộp bài, chấm điểm
  lib/pwa.ts, sw-template.js   PWA: đăng ký SW, cập nhật an toàn, cài app
  styles/tokens.css       design tokens sáng/tối (docs/DESIGN_SYSTEM.md)
  styles/app.css, exam.css
scripts/qa.mjs            QA trình duyệt end-to-end (hồi quy)
scripts/e2e/qa.mjs        E2E Exam Studio + PWA (5 kích thước, sáng/tối, offline, hai tab)
scripts/e2e/update.mjs    luồng "Có phiên bản mới"
scripts/exam-audit.mjs    kiểm định ngân hàng câu hỏi, đề cố định, vòng 2
scripts/build-forms.mjs   phát hành thêm đề cố định (không sửa đề cũ)
scripts/contrast-check.mjs, make-icons.mjs
scripts/check-links.mjs   kiểm tra URL nguồn
docs/                     brief, sổ nguồn, bản đồ chương trình, hướng dẫn nội dung, báo cáo QA
```

## Cài như ứng dụng (PWA)

Xem `docs/HUONG_DAN_CAI_DAT.md` (iPhone: Safari → Chia sẻ → Thêm vào MH chính; sao lưu/chuyển dữ liệu). Service worker chỉ có ở bản build (`npm run build && npm run preview`).

## Thêm hoặc sửa nội dung

Xem `docs/CONTENT_GUIDELINES.md`. Tóm tắt: sửa file trong `src/content/`, chạy `npm run check:content`, cập nhật `docs/CURRICULUM_MAP.md` và `docs/SOURCE_REGISTER.md`. Chỉ đổi bài sang `ready` khi nguồn đã được mở và đối chiếu.

## Chưa có

- Bài cho M07 (thiết bị) và M10 (thể loại chương trình).
- Đối chiếu nguồn (bị chặn mạng trong đợt xây dựng).
- Phần pháp luật Việt Nam của M02.
- Xuất PDF (dùng In của trình duyệt hoặc Markdown).
- Chấm phỏng vấn bằng AI: chưa làm. Chấm thử bài viết vòng 2 bằng AI đã có nhưng **tắt mặc định** — xem mục dưới.
- Kiểm thử trên iPhone/Safari thật (WebKit không có trong môi trường CI hiện tại).
- Tài khoản đăng nhập: không làm theo lựa chọn của chủ sản phẩm — đồng bộ dùng mã riêng tư (xem dưới).

## Chấm thử bài viết bằng AI (tùy chọn)

Bật trên Vercel → Project → Settings → Environment Variables:

- `ANTHROPIC_API_KEY` — khóa API Anthropic (chỉ ở máy chủ, không bao giờ đưa vào frontend).
- `SANSAN_GRADE_TOKEN` — mã truy cập tự đặt, ≥ 12 ký tự; đưa cho người học nhập ở **Cài đặt → Chấm thử bài viết bằng AI**.

Redeploy sau khi đặt biến. Thiếu một trong hai biến thì `/api/grade` trả 503 và nút chấm AI không hiện. Mỗi lần chấm tốn phí API theo số token của đề + bài; không có giới hạn lượt theo người dùng — chỉ chia sẻ mã cho người tin cậy.

## Đồng bộ giữa thiết bị (không tài khoản)

Người học bật ở **Cá nhân → Đồng bộ thiết bị**: SanSan tạo một mã 20 ký tự, nhập mã đó trên máy khác để học tiếp cùng tiến độ.

- Dữ liệu được nén và **mã hóa AES-GCM trong trình duyệt** bằng khóa suy ra từ mã (HKDF). Máy chủ chỉ nhận `SHA-256(mã)` và bản mã hóa — không đọc được dữ liệu, không khôi phục được mã.
- Tự đồng bộ khi mở app, khi có mạng lại, khi rời app và khoảng 15 giây sau mỗi thay đổi. Nếu hai máy cùng sửa trước khi đồng bộ, app **không tự ghi đè** mà hỏi người học giữ bản nào.
- Giới hạn: khoảng 1 MB sau nén cho mỗi mã; 40 yêu cầu/phút/IP; dữ liệu tự hết hạn sau 365 ngày không ghi.

**Bật trên Vercel:** Project → Storage (Marketplace) → tạo **Upstash for Redis** (gói miễn phí) và kết nối với project. Vercel tự thêm `KV_REST_API_URL` và `KV_REST_API_TOKEN` (cũng chấp nhận `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`). Redeploy. Chưa kết nối thì `/api/sync` trả 503 và mục đồng bộ báo "Máy chủ chưa bật đồng bộ".
