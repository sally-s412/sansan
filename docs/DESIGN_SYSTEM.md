# Design system — "Premium Editorial Academy"

Mục tiêu: một học viện cá nhân trang nhã, dễ đọc lâu, tập trung khi thi. Không phải dashboard nhiều màu.

## Token (`src/styles/tokens.css`)

| Nhóm | Light | Dark | Ghi chú |
|---|---|---|---|
| Nền `--bg` | `#F6F4EF` ivory | `#0B1322` deep navy | Dark không dùng đen tuyệt đối |
| Bề mặt `--surface` | `#FFFFFF` porcelain | `#111B2E` | `--surface-2/3` cho khối phụ |
| Chữ `--ink / -2 / -3` | navy `#101C33` / `#3A465C` / `#596376` | `#E9EDF5` / `#BCC6D8` / `#97A3BA` | `--ink-3` vẫn ≥ 4.5:1 trên mọi bề mặt |
| Nhấn `--accent` | cobalt `#2550D0` | `#8AA9FF` | Chỉ cho hành động chính, trạng thái chọn |
| Tích cực `--positive` | teal `#0A6F63` | `#5FD0C0` | Đúng/đạt — luôn kèm chữ + biểu tượng |
| Cảnh báo `--review` | `#835000` | `#F0B74E` | Đánh dấu xem lại, chưa đạt, ngoại tuyến |
| Lỗi `--danger` | `#B42318` | `#FF8F85` | Sai, hết giờ |
| Chuyển động | `--motion-fast` 150 ms, `--motion` 220 ms | | Tắt khi `prefers-reduced-motion` |
| Vùng an toàn | `--safe-top/bottom/left/right` = `env(safe-area-inset-*)` | | Header, bottom bar, phòng thi |

Tương phản kiểm bằng `node scripts/contrast-check.mjs` (30 cặp màu, light + dark, tất cả PASS ngưỡng WCAG AA 4.5:1 cho chữ).

## Nguyên tắc

- **Chữ**: Be Vietnam Pro (tự host). Thân bài 16–17 px, không nhỏ hơn 16 px trong ô nhập (tránh iOS tự zoom). Tiêu đề tracking âm nhẹ. Văn bản đọc dài giới hạn 65–75 ký tự (`--reading: 70ch`, `.x-prompt`, `.x-passage`, `.x-brief`).
- **Số**: đồng hồ, điểm, số câu dùng `font-variant-numeric: tabular-nums` (`.tnum`) để không "nhảy".
- **Viền mảnh, ít bóng**: thẻ dùng viền 1 px `--line`; bóng chỉ cho lớp nổi (dialog, banner).
- **Một CTA chính mỗi khu**: Trang chủ chỉ một nút `btn-primary` tùy ngữ cảnh (bài thi đang làm được ưu tiên).
- **Không chỉ dựa vào màu**: đáp án đúng/sai có nhãn "Đáp án đúng", "Bạn chọn", biểu tượng ✓/✕; ô số câu có `aria-label` đầy đủ trạng thái, biểu tượng cờ cho câu đánh dấu.
- **Vùng chạm ≥ 44 px** (`--tap`); bảng 60 câu trên mobile ô cao 44 px.

## Điều hướng (5 điểm)

Trang chủ `/` · Học viện `/hoc-vien` (gồm `/lo-trinh`, `/bai/*`, `/toa-soan`) · Ôn thi `/on-thi/*` · Studio `/thuc-hanh/*` · Cá nhân `/ca-nhan` (gồm `/so-tay`, `/cai-dat`).
Desktop: sidebar thu gọn được (lưu `localStorage: sansan.sidebar`). Mobile: header gọn theo khu + bottom bar 5 mục. Phòng thi, phòng viết, phỏng vấn ẩn toàn bộ khung (`body.focus-mode`).

## Thành phần chính (`src/styles/exam.css`, tiền tố `x-`)

- `x-continue-card`: thẻ "tiếp tục" có viền nhấn trái.
- `x-option`: phương án trắc nghiệm (radio ẩn có thể truy cập, chữ cái A–D, trạng thái `is-selected/is-correct/is-wrong`).
- `x-room*`: phòng thi — header dính (môn, mã đề, số câu đã làm, đồng hồ, Nộp bài), vùng câu hỏi, panel 60 ô (desktop) / bottom sheet (mobile), footer dính (Trước · Đánh dấu · bảng câu · Tiếp). Bài đọc hiển thị hai cột trên màn ≥ 1100 px.
- `x-sheet`: `<dialog>` — bottom sheet trên mobile, hộp giữa màn hình trên desktop; có Esc, focus trap.
- `x-writer*`: phòng viết — desktop chia đôi Đề bài | Bài làm; mobile chuyển tab.
