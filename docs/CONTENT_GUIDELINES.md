# Hướng dẫn biên soạn nội dung

## Nguyên tắc nguồn

1. **Không bịa**: ngày, tác giả, số trang, DOI, timestamp video, giấy phép. Không biết thì để trống.
2. `checkedAt` chỉ điền khi đã **thực sự mở** trang và đọc. Trạng thái truy cập ghi ở `accessStatus`.
3. Tham chiếu `verified: true` chỉ khi nhận định trong trường `supports` khớp với nội dung trang đã mở. Test tự động chặn `verified: true` trỏ tới nguồn chưa mở.
4. Bài chỉ được `status: 'ready'` khi các tham chiếu chính đã `verified`. Bài chưa đủ nguồn giữ `needs-source-review` hoặc `draft` và **không** được tính vào “bài sẵn sàng”.
5. Pháp luật Việt Nam: chỉ trích khi đã tra văn bản chính thức còn hiệu lực (số hiệu, ngày hiệu lực, điều khoản). Chưa tra được thì ghi rõ “chưa đủ nguồn”.
6. Nội dung của Berkeley Advanced Media Institute: **chỉ link-out** (theo chính sách tái phân phối S08). Không sao chép văn bản, ảnh, video.
7. Không dùng logo trường, đài, hãng tin. Không tải video/PDF không có quyền phân phối.

## Cấu trúc một bài (`Lesson` trong `src/content/types.ts`)

- `objectives`: 2–4 mục, động từ quan sát được (“lập”, “phân biệt”, “ước tính”), không dùng “hiểu”, “biết”.
- `context`: khi nào dùng, ai làm, phối hợp với ai, đầu vào, đầu ra, người duyệt.
- `sections`: đoạn ngắn, ≤ ~70 ký tự/dòng khi hiển thị; một ý một đoạn.
- `terms`: thuật ngữ + định nghĩa một câu; thêm tên tiếng Anh nếu ngành dùng phổ biến.
- `example`: tình huống **giả định** (gắn nhãn `gia-dinh`) hoặc ví dụ có nguồn; luôn có phần phân tích.
- `mistakes`: lỗi thường gặp + cách sửa.
- `quiz`: 3–5 câu, mỗi câu có giải thích cho đáp án đúng; tránh câu đánh đố chữ.
- `exercise`: đề, các bước, công cụ (`toolPath`), rubric (`rubricId`), bài mẫu.
- `estimate`: thời gian đọc và thực hành thực tế (không làm tròn đồng loạt).
- `version`: SemVer; tăng minor khi đổi nội dung, patch khi sửa lỗi chính tả.

## Văn phong

- Tiếng Việt rõ ràng, câu ngắn; xưng hô trung tính với người học (“bạn”).
- Không cường điệu, không hứa “thành thạo sau X phút”.
- Ví dụ về con người, địa phương, tổ chức: dùng nhân vật giả định, không gắn tên người thật.
- Không dùng emoji làm biểu tượng.

## Thêm bài mới

1. Thêm object vào `src/content/lessons/partN.ts`, export qua `src/content/index.ts`.
2. Thêm nguồn mới vào `src/content/sources.ts` nếu cần (để `checkedAt: null` nếu chưa mở).
3. `npm run check:content` — sửa mọi lỗi tham chiếu (ID trùng, tiên quyết vòng lặp, quiz ngoài 3–5 câu, rubric/công cụ không tồn tại…).
4. Cập nhật `docs/CURRICULUM_MAP.md` và `docs/SOURCE_REGISTER.md`.
