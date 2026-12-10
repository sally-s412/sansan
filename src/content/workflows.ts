import type { Workflow, WorkflowStep } from './types'

type S = Omit<WorkflowStep, 'refs'> & { refs?: WorkflowStep['refs'] }
const step = (s: S): WorkflowStep => ({ refs: [], ...s })

/**
 * Bốn luồng công việc minh họa. Các mốc duyệt là mô hình học tập, KHÔNG phải SOP bắt buộc của ngành
 * hay của một cơ quan cụ thể. Mỗi luồng theo dõi một sản phẩm mẫu giả định.
 */
export const WORKFLOWS: Workflow[] = [
  {
    id: 'wf-news',
    title: 'Tin / phóng sự thời sự',
    kind: 'news',
    summary: 'Từ đề xuất đến phát sóng, lưu trữ và sửa sai.',
    sampleProduct: 'Phóng sự 3 phút “Bếp ăn bán trú sau thông báo tăng giá” (giả định)',
    distinctNote: 'Duyệt diễn ra sau dựng và trước phát; sau phát vẫn có thể sửa sai.',
    steps: [
      step({
        id: 'n1', title: 'Đề xuất (pitch)', purpose: 'Biến sự kiện thành đề tài có góc tiếp cận.',
        responsibleRole: 'r-phong-vien', collaborators: ['r-bien-tap'], inputs: ['Sự kiện', 'Tài liệu nền'], outputs: ['Pitch một trang'],
        checklist: ['Có câu hỏi đề tài', 'Có công chúng cụ thể', 'Ghi chứng cứ dự kiến', 'Ghi rủi ro'],
        commonRisks: ['Đề tài quá rộng', 'Không có hình ảnh'], linkedLessons: ['L03'], linkedTemplates: ['tpl-pitch'],
        sampleState: 'Phóng viên đề xuất câu hỏi “Khoản tăng được tính từ đâu?”.',
      }),
      step({
        id: 'n2', title: 'Duyệt đề tài', purpose: 'Quyết định thực hiện, điều chỉnh hoặc từ chối.',
        responsibleRole: 'r-bien-tap', collaborators: ['r-thu-ky'], approver: 'r-lanh-dao', inputs: ['Pitch'], outputs: ['Quyết định + phân công'],
        checklist: ['Phù hợp định hướng', 'Khả thi trong thời hạn', 'Rủi ro được nêu'], commonRisks: ['Duyệt miệng, không ghi lại điều kiện'],
        reworkPath: 'Trả về bước 1 kèm yêu cầu cụ thể (thu hẹp góc, thêm chứng cứ).', linkedLessons: ['L02', 'L03'], linkedTemplates: [],
        sampleState: 'Duyệt với điều kiện: không quay mặt học sinh.',
      }),
      step({
        id: 'n3', title: 'Xác minh và tác nghiệp', purpose: 'Thu thập chứng cứ, phỏng vấn, ghi hình.',
        responsibleRole: 'r-phong-vien', collaborators: ['r-quay-phim', 'r-tu-lieu'], inputs: ['Pitch đã duyệt', 'Kế hoạch hiện trường'], outputs: ['Bảng dữ kiện', 'Tư liệu đã log'],
        checklist: ['Bảng dữ kiện có trạng thái', 'Đã đề nghị phản hồi', 'Shot list must-have đã quay', 'Tư liệu sao lưu'],
        commonRisks: ['Nhân vật hủy hẹn', 'Chứng cứ đổi hướng câu chuyện'], reworkPath: 'Nếu chứng cứ đổi hướng → báo biên tập, có thể quay lại bước 2.',
        linkedLessons: ['L04', 'L05', 'L07'], linkedTemplates: ['tpl-verification', 'tpl-interview', 'tpl-shotlist'],
        sampleState: 'Đã có thông báo của trường, 2 phỏng vấn, chuỗi cảnh bếp.',
      }),
      step({
        id: 'n4', title: 'Viết và dựng', purpose: 'Ghép thành sản phẩm theo kịch bản hai cột.',
        responsibleRole: 'r-hau-ky', collaborators: ['r-phong-vien'], inputs: ['Kịch bản hai cột', 'Tư liệu đã log'], outputs: ['Bản dựng'],
        checklist: ['Kịch bản đã duyệt', 'Thời lượng khớp mục tiêu', 'CG đúng'], commonRisks: ['Vượt thời lượng', 'Hình không khớp lời'],
        linkedLessons: ['L08'], linkedTemplates: ['tpl-script'], sampleState: 'Bản dựng 3:08 — cần cắt 8 giây lời bình.',
      }),
      step({
        id: 'n5', title: 'Duyệt nội dung và kỹ thuật', purpose: 'Kiểm tra trước khi phát.',
        responsibleRole: 'r-bien-tap', collaborators: ['r-ky-thuat'], approver: 'r-lanh-dao', inputs: ['Bản dựng', 'Bảng dữ kiện'], outputs: ['Bản đã duyệt / phiếu trả lại'],
        checklist: ['Khẳng định truy được về bảng dữ kiện', 'Phản hồi được thể hiện', 'Âm thanh/hình đạt'], commonRisks: ['Duyệt vội vì sát giờ'],
        reworkPath: 'Trả về bước 4 với timecode và lý do.', linkedLessons: ['L11'], linkedTemplates: ['tpl-review'],
        sampleState: 'Trả lại 1 lỗi: CG tên phụ huynh chưa có sự đồng ý.',
      }),
      step({
        id: 'n6', title: 'Phát sóng / xuất bản', purpose: 'Đưa sản phẩm tới công chúng.',
        responsibleRole: 'r-ky-thuat', collaborators: ['r-phan-phoi', 'r-bien-tap'], inputs: ['Bản đã duyệt', 'Rundown'], outputs: ['Sản phẩm phát hành'],
        checklist: ['Đúng vị trí trong rundown', 'Bản web/mạng xã hội nhất quán'], commonRisks: ['Phát nhầm phiên bản'],
        linkedLessons: ['L10', 'L12'], linkedTemplates: ['tpl-rundown'], sampleState: 'Phát 19:00 thứ Sáu, đăng web 19:15.',
      }),
      step({
        id: 'n7', title: 'Lưu trữ và sửa sai', purpose: 'Lưu hồ sơ; xử lý sai sót minh bạch.',
        responsibleRole: 'r-tu-lieu', collaborators: ['r-bien-tap', 'r-phan-phoi'], approver: 'r-lanh-dao', inputs: ['Sản phẩm', 'Phản ánh'], outputs: ['Hồ sơ lưu trữ', 'Đính chính nếu cần'],
        checklist: ['Lưu bảng dữ kiện cùng sản phẩm', 'Ghi chú đính chính khi sửa'], commonRisks: ['Sửa lặng lẽ'],
        linkedLessons: ['L11'], linkedTemplates: [], sampleState: 'Lưu trữ kèm bảng dữ kiện; không có đính chính.',
      }),
    ],
  },
  {
    id: 'wf-talk',
    title: 'Tọa đàm ghi hình',
    kind: 'talkshow',
    summary: 'Brief → khách mời → kịch bản/rundown → rehearsal → ghi hình → hậu kỳ → duyệt.',
    sampleProduct: 'Tọa đàm 25 phút “Nhà ở cho công nhân” (giả định)',
    distinctNote: 'Duyệt cuối diễn ra sau hậu kỳ vì là chương trình ghi hình.',
    steps: [
      step({ id: 't1', title: 'Brief', purpose: 'Xác định mục tiêu, công chúng, thời lượng, định dạng.', responsibleRole: 'r-bien-tap', collaborators: ['r-ke-hoach'], approver: 'r-lanh-dao', inputs: ['Định hướng chương trình'], outputs: ['Brief'], checklist: ['Câu hỏi trung tâm', 'Thời lượng', 'Ngày ghi/phát'], commonRisks: ['Brief mơ hồ'], linkedLessons: ['L01', 'L09'], linkedTemplates: ['tpl-plan'], sampleState: 'Câu hỏi: giải pháp nhà ở cho công nhân khu công nghiệp?' }),
      step({ id: 't2', title: 'Khách mời và research', purpose: 'Chọn khách đa chiều, chuẩn bị hồ sơ.', responsibleRole: 'r-phong-vien', collaborators: ['r-bien-tap'], inputs: ['Brief'], outputs: ['Danh sách khách + dự phòng', 'Hồ sơ khách'], checklist: ['Có khách dự phòng', 'Xác nhận lịch bằng văn bản', 'Hồ sơ khách đã kiểm tra'], commonRisks: ['Khách hủy sát giờ', 'Thiếu góc nhìn đối lập'], reworkPath: 'Khách hủy → kích hoạt khách dự phòng hoặc điều chỉnh rundown.', linkedLessons: ['L05'], linkedTemplates: ['tpl-interview'], sampleState: '3 khách + 1 dự phòng.' }),
      step({ id: 't3', title: 'Kịch bản và rundown', purpose: 'Cấu trúc phần, câu hỏi, thời lượng.', responsibleRole: 'r-bien-tap', collaborators: ['r-mc', 'r-dao-dien'], approver: 'r-lanh-dao', inputs: ['Hồ sơ khách'], outputs: ['Rundown', 'Bộ câu hỏi'], checklist: ['Tổng thời lượng khớp', 'Có phóng sự mở đầu đã duyệt'], commonRisks: ['Quá nhiều câu hỏi'], linkedLessons: ['L10'], linkedTemplates: ['tpl-rundown'], sampleState: 'Rundown 4 phần, 25:00.' }),
      step({ id: 't4', title: 'Chuẩn bị và rehearsal', purpose: 'Kiểm tra trường quay, kỹ thuật, tập dượt.', responsibleRole: 'r-dao-dien', collaborators: ['r-floor-manager', 'r-ky-thuat', 'r-am-thanh'], inputs: ['Rundown'], outputs: ['Trường quay sẵn sàng'], checklist: ['Micro từng khách', 'Ánh sáng', 'Cue đã thống nhất'], commonRisks: ['Thiết bị lỗi'], linkedLessons: ['L10'], linkedTemplates: [], sampleState: 'Rehearsal với người thay khách.' }),
      step({ id: 't5', title: 'Ghi hình', purpose: 'Ghi chương trình theo rundown.', responsibleRole: 'r-dao-dien', collaborators: ['r-mc', 'r-floor-manager'], inputs: ['Rundown'], outputs: ['Tư liệu ghi hình'], checklist: ['Theo dõi thời lượng từng phần', 'Ghi chú điểm cần sửa trong hậu kỳ'], commonRisks: ['Khách nói vượt giờ'], linkedLessons: ['L10'], linkedTemplates: [], sampleState: 'Ghi 31 phút, cần cắt còn 25.' }),
      step({ id: 't6', title: 'Hậu kỳ', purpose: 'Dựng, chữ, đồ họa, âm thanh.', responsibleRole: 'r-hau-ky', collaborators: ['r-bien-tap'], inputs: ['Tư liệu', 'Ghi chú'], outputs: ['Bản hoàn chỉnh'], checklist: ['Cắt không làm sai ý khách', 'CG đúng'], commonRisks: ['Cắt làm đổi nghĩa'], linkedLessons: ['L08'], linkedTemplates: [], sampleState: 'Bản 25:02.' }),
      step({ id: 't7', title: 'Duyệt và phát hành', purpose: 'Duyệt nội dung/kỹ thuật, lên lịch phát.', responsibleRole: 'r-bien-tap', collaborators: ['r-phan-phoi', 'r-ky-thuat'], approver: 'r-lanh-dao', inputs: ['Bản hoàn chỉnh'], outputs: ['Bản phát'], checklist: ['Ý khách được thể hiện công bằng'], commonRisks: ['Khách phản đối đoạn cắt'], reworkPath: 'Trả về hậu kỳ.', linkedLessons: ['L11'], linkedTemplates: ['tpl-review'], sampleState: 'Duyệt, phát Chủ nhật.' }),
    ],
  },
  {
    id: 'wf-live',
    title: 'Chương trình trực tiếp',
    kind: 'live',
    summary: 'Chuẩn bị → rehearsal → kiểm tra sẵn sàng → lên sóng và xử lý sự cố → tổng kết.',
    sampleProduct: 'Bản tin trực tiếp 15 phút (giả định)',
    distinctNote: 'Không có khâu “duyệt sau dựng” cho phần trực tiếp: kiểm soát nằm ở chuẩn bị, rundown, phương án dự phòng và quyết định tức thời của một đầu mối.',
    steps: [
      step({ id: 'l1', title: 'Chuẩn bị', purpose: 'Gom sản phẩm đã duyệt, lập rundown, phương án dự phòng.', responsibleRole: 'r-bien-tap', collaborators: ['r-dao-dien', 'r-ky-thuat'], approver: 'r-lanh-dao', inputs: ['Sản phẩm đã duyệt', 'Khung giờ'], outputs: ['Rundown', 'Danh sách dự phòng'], checklist: ['Mỗi mục có thời lượng', 'Đánh dấu mục co giãn', 'Có tin dự phòng'], commonRisks: ['Thiếu mục dự phòng'], linkedLessons: ['L10'], linkedTemplates: ['tpl-rundown'], sampleState: 'Rundown 15:00, 1 tin dự phòng 0:40.' }),
      step({ id: 'l2', title: 'Rehearsal', purpose: 'Chạy thử chuyển cảnh, cue, kết nối.', responsibleRole: 'r-dao-dien', collaborators: ['r-floor-manager', 'r-mc', 'r-ky-thuat'], inputs: ['Rundown'], outputs: ['Danh sách lỗi cần xử lý'], checklist: ['Thử kết nối hiện trường', 'Thử đồ họa'], commonRisks: ['Bỏ qua rehearsal vì gấp'], linkedLessons: ['L10'], linkedTemplates: [], sampleState: 'Kết nối điểm cầu chập chờn.' }),
      step({ id: 'l3', title: 'Kiểm tra sẵn sàng', purpose: 'Xác nhận mọi vị trí sẵn sàng trước giờ lên sóng.', responsibleRole: 'r-dao-dien', collaborators: ['r-ky-thuat', 'r-floor-manager', 'r-bien-tap'], inputs: ['Checklist'], outputs: ['Xác nhận sẵn sàng'], checklist: ['Nguồn hình dự phòng', 'Đầu mối quyết định rõ', 'Câu dẫn lấp giờ'], commonRisks: ['Không rõ ai quyết định'], linkedLessons: ['L10'], linkedTemplates: [], sampleState: 'Producer là đầu mối; có câu dẫn thay thế điểm cầu.' }),
      step({ id: 'l4', title: 'Lên sóng và xử lý sự cố', purpose: 'Phát theo rundown, điều chỉnh khi có sự cố.', responsibleRole: 'r-bien-tap', collaborators: ['r-dao-dien', 'r-floor-manager', 'r-mc', 'r-ky-thuat'], inputs: ['Rundown'], outputs: ['Chương trình đã phát', 'Nhật ký sự cố'], checklist: ['Theo dõi back-time', 'Một đầu mối ra quyết định'], commonRisks: ['Mất tín hiệu', 'Vượt giờ'], reworkPath: 'Không có “làm lại”: dùng phương án dự phòng, sửa ngay trên sóng nếu sai.', linkedLessons: ['L10', 'L11'], linkedTemplates: [], sampleState: 'Mất tín hiệu điểm cầu 20 giây → chuyển tin dự phòng.' }),
      step({ id: 'l5', title: 'Tổng kết và lưu trữ', purpose: 'Rút kinh nghiệm, lưu bản phát, xử lý đính chính nếu có.', responsibleRole: 'r-bien-tap', collaborators: ['r-tu-lieu', 'r-ky-thuat'], approver: 'r-lanh-dao', inputs: ['Nhật ký sự cố'], outputs: ['Biên bản rút kinh nghiệm'], checklist: ['Ghi nguyên nhân sự cố', 'Cập nhật checklist'], commonRisks: ['Không ghi lại nên lặp lỗi'], linkedLessons: ['L11'], linkedTemplates: [], sampleState: 'Bổ sung: thử kết nối 2 lần trước giờ phát.' }),
    ],
  },
  {
    id: 'wf-digital',
    title: 'Bài báo số',
    kind: 'digital',
    summary: 'Giao đề tài → tác nghiệp/xác minh → viết → biên tập/duyệt → xuất bản → cập nhật/đính chính.',
    sampleProduct: 'Bài web “Cá chết dọc kênh Bình Lợi” (giả định)',
    distinctNote: 'Bài số có thể được cập nhật sau xuất bản — cần ghi rõ mốc cập nhật và đính chính.',
    steps: [
      step({ id: 'd1', title: 'Giao đề tài', purpose: 'Phân công và thống nhất hướng.', responsibleRole: 'r-thu-ky', collaborators: ['r-phong-vien'], inputs: ['Tin nóng / pitch'], outputs: ['Phân công'], checklist: ['Hạn nộp', 'Góc tiếp cận'], commonRisks: ['Giao trùng người'], linkedLessons: ['L03'], linkedTemplates: ['tpl-pitch'], sampleState: 'Giao phóng viên mảng môi trường, hạn 16:00.' }),
      step({ id: 'd2', title: 'Tác nghiệp và xác minh', purpose: 'Lập bảng dữ kiện, liên hệ nguồn.', responsibleRole: 'r-phong-vien', collaborators: ['r-tu-lieu'], inputs: ['Phân công'], outputs: ['Bảng dữ kiện'], checklist: ['Khẳng định tách riêng', 'Đề nghị phản hồi'], commonRisks: ['Dùng bài đăng mạng xã hội làm bằng chứng'], linkedLessons: ['L04'], linkedTemplates: ['tpl-verification'], sampleState: 'K3 nguyên nhân: không thể xác minh lúc này.' }),
      step({ id: 'd3', title: 'Viết', purpose: 'Viết tin đúng mức chắc chắn.', responsibleRole: 'r-phong-vien', collaborators: [], inputs: ['Bảng dữ kiện'], outputs: ['Bản thảo'], checklist: ['Tiêu đề được chứng minh', 'Dẫn nguồn'], commonRisks: ['Tiêu đề phóng đại'], linkedLessons: ['L06'], linkedTemplates: [], sampleState: 'Bản thảo 230 chữ.' }),
      step({ id: 'd4', title: 'Biên tập và duyệt', purpose: 'Kiểm tra nội dung, tiêu đề, ảnh.', responsibleRole: 'r-bien-tap', collaborators: ['r-thu-ky'], approver: 'r-thu-ky', inputs: ['Bản thảo', 'Bảng dữ kiện'], outputs: ['Bản duyệt'], checklist: ['Đối chiếu bảng dữ kiện', 'Alt text ảnh'], commonRisks: ['Sửa tiêu đề làm sai nghĩa'], reworkPath: 'Trả phóng viên bổ sung.', linkedLessons: ['L11'], linkedTemplates: ['tpl-review'], sampleState: 'Sửa tiêu đề bỏ chữ “do nhà máy”.' }),
      step({ id: 'd5', title: 'Xuất bản', purpose: 'Đăng và phân phối.', responsibleRole: 'r-phan-phoi', collaborators: ['r-bien-tap'], inputs: ['Bản duyệt'], outputs: ['Bài đã đăng'], checklist: ['Tiêu đề mạng xã hội không vượt nội dung'], commonRisks: ['Bản rút gọn bóp méo'], linkedLessons: ['L12'], linkedTemplates: [], sampleState: 'Đăng 16:30.' }),
      step({ id: 'd6', title: 'Cập nhật / đính chính', purpose: 'Cập nhật khi có kết quả mới; sửa sai minh bạch.', responsibleRole: 'r-bien-tap', collaborators: ['r-phong-vien', 'r-phan-phoi'], approver: 'r-lanh-dao', inputs: ['Thông tin mới'], outputs: ['Bản cập nhật có ghi chú'], checklist: ['Ghi mốc cập nhật', 'Sửa mọi nền tảng'], commonRisks: ['Sửa lặng lẽ'], linkedLessons: ['L11', 'L12'], linkedTemplates: [], sampleState: 'Hôm sau cập nhật kết quả quan trắc kèm ghi chú.' }),
    ],
  },
]

export const workflowById = new Map(WORKFLOWS.map((w) => [w.id, w]))
