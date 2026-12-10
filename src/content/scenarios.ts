import type { Scenario } from './types'

/** Ba tình huống GIẢ ĐỊNH. Không có đáp án tuyệt đối; lựa chọn được đánh giá theo lập luận. */
export const SCENARIOS: Scenario[] = [
  {
    id: 'sc-social',
    title: 'Tin nóng từ mạng xã hội, nguồn chưa đủ',
    label: 'gia-dinh',
    role: 'Biên tập viên trực bàn tin số',
    brief: '16:05. Một video 30 giây lan truyền: xe khách lật trên đèo Mây Trắng (địa danh giả định), bài đăng ghi “ít nhất 10 người chết”. Đối thủ đã đăng tin trích bài đăng. Bạn có một phóng viên cộng tác ở tỉnh, cách hiện trường 2 giờ.',
    start: 'a',
    nodes: [
      {
        id: 'a',
        situation: 'Trưởng ban nhắn: “Đối thủ lên rồi, mình lên ngay đi.” Bạn làm gì trong 10 phút đầu?',
        documents: [
          { title: 'Bài đăng gốc (mô phỏng)', body: '“Xe khách lật trên đèo Mây Trắng chiều nay, ít nhất 10 người chết!!! Chia sẻ để mọi người biết.” — tài khoản lập 3 tháng trước, không rõ chủ.' },
          { title: 'Video (mô tả)', body: '30 giây, quay từ xa, thấy xe nằm nghiêng bên vực, trời nắng; không thấy biển số; có tiếng nói giọng địa phương.' },
        ],
        choices: [
          { id: 'a1', label: 'Đăng ngay tin “xe khách lật, ít nhất 10 người chết” trích bài đăng.', consequence: 'Tin lên trước 5 phút. 40 phút sau, công an tỉnh thông báo 2 người bị thương, không ai tử vong. Bạn phải đính chính.', reasoning: 'Con số thương vong là khẳng định nặng nhất và chưa có nguồn nào xác minh. “Trích bài đăng” không chuyển trách nhiệm khỏi tòa soạn.', quality: 'rui-ro', next: 'c' },
          { id: 'a2', label: 'Gọi đường dây nóng công an/cứu hộ tỉnh và phóng viên cộng tác; tìm người quay video; chưa đăng.', consequence: '16:20: Công an huyện xác nhận có tai nạn, đang cứu hộ, chưa có số liệu thương vong. Người quay video trả lời tin nhắn, cho biết quay lúc 15:40.', reasoning: 'Ưu tiên xác minh khẳng định trung tâm (có tai nạn không, khi nào, ở đâu) trước khi đăng.', quality: 'manh', next: 'b' },
          { id: 'a3', label: 'Đăng tin ngắn “có tai nạn trên đèo, đang xác minh” mà không có nguồn nào xác nhận.', consequence: 'Tin lên sớm nhưng chỉ dựa trên video chưa rõ nguồn; độc giả bình luận hỏi nguồn.', reasoning: 'Có tiến bộ (không nêu số chết), nhưng vẫn đăng khi chưa có nguồn độc lập xác nhận sự kiện xảy ra. Một số tòa soạn chấp nhận cách này khi ghi rõ “video chưa được kiểm chứng” — đây là điểm tranh luận nghề nghiệp.', quality: 'chap-nhan', next: 'b' },
        ],
      },
      {
        id: 'b',
        situation: '16:25. Đã có xác nhận chính thức về tai nạn, chưa có số thương vong. Bạn viết gì?',
        choices: [
          { id: 'b1', label: 'Tin ngắn: có tai nạn, thời gian, địa điểm theo công an huyện; “chưa có thông tin chính thức về thương vong”; sẽ cập nhật.', consequence: 'Tin chính xác, được cập nhật 3 lần trong 2 giờ với ghi chú mốc thời gian. Không phải đính chính.', reasoning: 'Viết đúng mức chắc chắn và minh bạch về điều chưa biết.', quality: 'manh' },
          { id: 'b2', label: 'Tin ngắn có thêm “theo mạng xã hội, có thể nhiều người tử vong”.', consequence: 'Thông tin không xác minh lan sang tin của bạn; nhiều người thân hành khách hoảng loạn gọi đến tòa soạn.', reasoning: 'Nhắc lại tin đồn — kể cả có dẫn “theo mạng xã hội” — có thể gây hại thật, đặc biệt với thân nhân.', quality: 'rui-ro' },
        ],
      },
      {
        id: 'c',
        situation: 'Bạn phải xử lý tin đã đăng sai số thương vong.',
        choices: [
          { id: 'c1', label: 'Sửa con số, thêm ghi chú đính chính nêu rõ đã sai gì và khi nào; rà các nền tảng đã chia sẻ.', consequence: 'Một số độc giả phàn nàn nhưng ghi nhận sự minh bạch. Tòa soạn lập rút kinh nghiệm.', reasoning: 'Sửa sai minh bạch là cách giữ niềm tin sau khi đã sai.', quality: 'manh' },
          { id: 'c2', label: 'Sửa lặng lẽ con số, không ghi chú.', consequence: 'Ảnh chụp màn hình bản cũ lan truyền; tòa soạn bị chỉ trích vì che giấu.', reasoning: 'Sửa lặng lẽ làm mất niềm tin hơn chính lỗi ban đầu.', quality: 'rui-ro' },
        ],
      },
    ],
    debrief: {
      principles: ['Khẳng định nặng nhất (thương vong, nguyên nhân, cáo buộc) cần chứng cứ mạnh nhất.', '“Trích nguồn mạng xã hội” không thay cho xác minh.', 'Minh bạch về điều chưa biết là thông tin có giá trị.', 'Sai thì sửa công khai.'],
      discussion: ['Có nên đăng “video chưa kiểm chứng” khi sự kiện có thể ảnh hưởng an toàn công cộng (ví dụ cảnh báo tránh đường)?', 'Áp lực “đi trước đối thủ” nên được cân bằng thế nào với rủi ro gây hại?'],
      linkedLessons: ['L04', 'L06', 'L11'],
    },
  },
  {
    id: 'sc-guest',
    title: 'Tọa đàm bị khách mời hủy sát giờ',
    label: 'gia-dinh',
    role: 'Biên tập viên phụ trách tọa đàm',
    brief: 'Tọa đàm 25 phút “Nhà ở cho công nhân” ghi hình 14:00. 11:30, đại diện cơ quan quản lý (khách quan trọng nhất, phụ trách chính sách) báo không thể đến. Hai khách còn lại: chuyên gia đô thị và đại diện doanh nghiệp. Lịch phát cố định Chủ nhật.',
    start: 'a',
    nodes: [
      {
        id: 'a',
        situation: 'Bạn còn 2 giờ 30 phút. Lựa chọn nào?',
        documents: [{ title: 'Danh sách dự phòng (mô phỏng)', body: 'Khách dự phòng đã liên hệ từ tuần trước: một cán bộ nghiên cứu chính sách nhà ở (không đại diện cơ quan quản lý), đã nói “có thể hỗ trợ nếu cần”.' }],
        choices: [
          { id: 'a1', label: 'Mời khách dự phòng, điều chỉnh rundown và câu hỏi; ghi trên sóng rằng cơ quan quản lý đã được mời nhưng không tham gia.', consequence: 'Ghi hình đúng giờ. Phần chính sách được phân tích nhưng không có cam kết của cơ quan quản lý; bạn xin văn bản trả lời để chèn đồ họa.', reasoning: 'Kích hoạt phương án dự phòng đã chuẩn bị; minh bạch với khán giả về thiếu vắng một bên.', quality: 'manh', next: 'b' },
          { id: 'a2', label: 'Giữ hai khách, ghi hình như cũ.', consequence: 'Thiếu tiếng nói chính sách; hai khách đều phê bình chính sách hiện hành mà không có phản hồi → chương trình mất cân bằng.', reasoning: 'Thiếu một bên quan trọng làm giảm tính công bằng; cần ít nhất cách thể hiện quan điểm của bên vắng mặt.', quality: 'rui-ro', next: 'b' },
          { id: 'a3', label: 'Đề nghị dời ghi hình sang hôm sau và đổi lịch phát.', consequence: 'Cơ quan quản lý đồng ý đến hôm sau, nhưng phải xin đổi lịch phát; tốn thêm chi phí trường quay.', reasoning: 'Hợp lý nếu sự hiện diện của cơ quan quản lý là cốt lõi và lịch phát co giãn được — ở đây lịch phát cố định nên chi phí cao. Đây là lựa chọn có tranh luận.', quality: 'chap-nhan' },
        ],
      },
      {
        id: 'b',
        situation: 'Trong ghi hình, đại diện doanh nghiệp nói một con số về số công nhân thuê trọ mà bạn chưa kiểm chứng.',
        choices: [
          { id: 'b1', label: 'Ghi chú lại; trong hậu kỳ kiểm tra con số, nếu không xác minh được thì thêm chú thích hoặc cắt.', consequence: 'Con số khác số liệu công bố; bạn thêm CG “số liệu theo khách mời, chưa được kiểm chứng độc lập” hoặc cắt đoạn đó.', reasoning: 'Chương trình ghi hình có hậu kỳ — tận dụng để kiểm chứng.', quality: 'manh' },
          { id: 'b2', label: 'Để nguyên vì đó là ý kiến khách.', consequence: 'Khán giả hiểu con số là dữ kiện; tòa soạn nhận phản ánh.', reasoning: 'Con số là khẳng định dữ kiện, không phải ý kiến.', quality: 'rui-ro' },
        ],
      },
    ],
    debrief: {
      principles: ['Luôn có khách dự phòng và xác nhận lịch bằng văn bản.', 'Thiếu một bên → minh bạch với khán giả và tìm cách thể hiện quan điểm bên đó.', 'Tọa đàm ghi hình có hậu kỳ: dùng nó để kiểm chứng.'],
      discussion: ['Khi nào nên dời ghi hình thay vì thay khách?', 'Dẫn “đã mời nhưng không tham gia” có công bằng với bên vắng mặt không?'],
      linkedLessons: ['L05', 'L09', 'L01'],
    },
  },
  {
    id: 'sc-live',
    title: 'Trực tiếp vượt thời lượng và mất một nguồn hình',
    label: 'gia-dinh',
    role: 'Producer bản tin trực tiếp',
    brief: 'Bản tin 15:00 bắt đầu 19:00:00, phải kết thúc đúng 19:15:00. Rundown có điểm cầu trực tiếp từ hiện trường lễ hội (2:00) ở mục 6. Lúc 19:06:30 bạn đang trễ 35 giây so với back-time.',
    start: 'a',
    nodes: [
      {
        id: 'a',
        situation: '19:07:10. Kỹ thuật báo: tín hiệu điểm cầu mất, không rõ khi nào có lại. Mục 6 sẽ lên sau 20 giây.',
        documents: [{ title: 'Phần rundown còn lại (mô phỏng)', body: '6. Điểm cầu lễ hội 2:00 (trực tiếp) · 7. Phóng sự giáo dục 2:30 (đã dựng, cố định) · 8. Tin ngắn 0:40 (co giãn/cắt được) · 9. Thời tiết 1:00 · 10. Kết 0:15 · Dự phòng: tin giao thông 0:40 (đã dựng).' }],
        choices: [
          { id: 'a1', label: 'Chuyển sang phóng sự giáo dục (mục 7) ngay; báo người dẫn câu chuyển; giữ điểm cầu nếu tín hiệu có lại sau.', consequence: 'Lên sóng liền mạch. Tín hiệu có lại lúc 19:10; bạn chèn điểm cầu rút gọn 1:00 và cắt tin ngắn → kết đúng 19:15:00 sau khi co phần kết.', reasoning: 'Đổi thứ tự mục cố định lên trước, giữ cửa cho điểm cầu; một đầu mối quyết định và truyền nhất quán tới đạo diễn/floor manager.', quality: 'manh', next: 'b' },
          { id: 'a2', label: 'Giữ người dẫn trên hình, chờ tín hiệu, người dẫn nói lấp.', consequence: 'Người dẫn nói lấp 40 giây không có nội dung; tín hiệu vẫn chưa có; chương trình trễ thêm.', reasoning: 'Chờ không có giới hạn làm trễ thêm và tạo khoảng chết trên sóng.', quality: 'rui-ro', next: 'b' },
          { id: 'a3', label: 'Chạy tin dự phòng giao thông 0:40 rồi đánh giá lại.', consequence: 'Lên sóng ổn; nhưng tổng thời lượng tăng thêm 40 giây, phải cắt nhiều hơn ở cuối.', reasoning: 'Hợp lý khi phóng sự mục 7 chưa sẵn sàng; ở đây mục 7 đã dựng nên đưa lên trước hiệu quả hơn.', quality: 'chap-nhan', next: 'b' },
        ],
      },
      {
        id: 'b',
        situation: '19:12:40. Bạn vẫn trễ 25 giây so với back-time. Còn: thời tiết 1:00, kết 0:15 (và tin ngắn 0:40 nếu chưa cắt).',
        choices: [
          { id: 'b1', label: 'Cắt tin ngắn (nếu còn), rút thời tiết còn 0:45, báo floor manager ra hiệu thời gian cho người dẫn.', consequence: 'Kết thúc 19:15:00. Người dẫn nhận tín hiệu đúng lúc.', reasoning: 'Cắt mục co giãn, giữ mục cố định; truyền tín hiệu qua floor manager.', quality: 'manh' },
          { id: 'b2', label: 'Không cắt gì, để kết thúc trễ.', consequence: 'Chương trình lấn sang khung kế tiếp 25 giây, gây ảnh hưởng chương trình sau và quảng cáo.', reasoning: 'Khung giờ trực tiếp cố định là ràng buộc cứng.', quality: 'rui-ro' },
        ],
      },
    ],
    debrief: {
      principles: ['Trực tiếp không có “duyệt sau dựng”: kiểm soát nằm ở rundown, back-time và phương án dự phòng.', 'Một đầu mối quyết định; thay đổi truyền nhất quán.', 'Biết trước mục cố định, co giãn, có thể cắt.'],
      discussion: ['Khi nào nên bỏ hẳn điểm cầu thay vì chờ?', 'Người dẫn nên nói gì với khán giả khi mất tín hiệu?'],
      linkedLessons: ['L10', 'L02'],
    },
  },
]

export const scenarioById = new Map(SCENARIOS.map((s) => [s.id, s]))
