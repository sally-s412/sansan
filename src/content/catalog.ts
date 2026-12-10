import type { LearningPath, Rubric, Template, Term } from './types'
import { LESSONS } from './index'

export const PATHS: LearningPath[] = [
  {
    id: 'p-overview',
    title: 'Nền tảng tổng quan',
    audience: 'Người đi làm muốn hiểu cơ quan báo chí – đài truyền hình vận hành thế nào.',
    goal: 'Nắm thể loại, vai trò, luồng công việc và nguyên tắc xác minh.',
    steps: [
      { moduleId: 'M01', why: 'Biết mình đang nói về thể loại nào.' },
      { moduleId: 'M03', why: 'Biết ai làm gì, ai duyệt.' },
      { moduleId: 'M02', why: 'Hiểu vì sao xác minh là trung tâm.' },
      { moduleId: 'M11', why: 'Thấy một đề tài đi qua nhiều nền tảng.' },
    ],
    recommendedLessons: ['L01', 'L02', 'L04', 'L12'],
  },
  {
    id: 'p-reporter',
    title: 'Phóng viên / biên tập',
    audience: 'Muốn rèn kỹ năng tìm đề tài, xác minh, phỏng vấn, viết.',
    goal: 'Đi từ sự kiện đến bản tin chính xác và có thể duyệt.',
    steps: [
      { moduleId: 'M04', why: 'Tìm đề tài và góc tiếp cận.' },
      { moduleId: 'M02', why: 'Xác minh trước khi viết.' },
      { moduleId: 'M05', why: 'Viết đúng mức chắc chắn.' },
      { moduleId: 'M08', why: 'Duyệt và sửa sai.' },
    ],
    recommendedLessons: ['L03', 'L04', 'L05', 'L06', 'L11'],
  },
  {
    id: 'p-production',
    title: 'Sản xuất truyền hình',
    audience: 'Muốn hiểu sản xuất phóng sự, trường quay và trực tiếp.',
    goal: 'Lập shot list, kịch bản hai cột, rundown và hiểu phòng điều khiển.',
    steps: [
      { moduleId: 'M06', why: 'Kể chuyện bằng hình.' },
      { moduleId: 'M08', why: 'Kịch bản hai cột và duyệt.' },
      { moduleId: 'M09', why: 'Rundown và trực tiếp.' },
      { moduleId: 'M07', why: 'Kỹ thuật (chưa đủ nguồn).' },
    ],
    recommendedLessons: ['L01', 'L07', 'L08', 'L10', 'L11'],
  },
  {
    id: 'p-management',
    title: 'Quản lý sản xuất / dự án',
    audience: 'Muốn điều phối dự án báo chí – truyền hình: lịch, người, rủi ro, chất lượng.',
    goal: 'Lập kế hoạch sản xuất, hiểu thẩm quyền duyệt và quản lý thay đổi.',
    steps: [
      { moduleId: 'M03', why: 'Hiểu tổ chức và bàn giao.' },
      { moduleId: 'M12', why: 'Lịch, ngân sách, rủi ro.' },
      { moduleId: 'M09', why: 'Kiểm soát thời lượng.' },
      { moduleId: 'M08', why: 'Nghiệm thu chất lượng.' },
    ],
    recommendedLessons: ['L02', 'L09', 'L10', 'L11', 'L01'],
  },
]

const lv = (a: string, b: string, c: string): [string, string, string] => [a, b, c]

export const RUBRICS: Rubric[] = [
  {
    id: 'rb-pitch',
    title: 'Rubric pitch đề tài',
    criteria: [
      { id: 'clarity', name: 'Độ rõ đề tài', levels: lv('Chủ đề chung, chưa thành câu hỏi', 'Có câu hỏi nhưng còn rộng', 'Câu hỏi cụ thể, kiểm chứng được') },
      { id: 'evidence', name: 'Chất lượng chứng cứ dự kiến', levels: lv('Chưa có chứng cứ', 'Có chứng cứ nhưng chưa rõ cách lấy', 'Chứng cứ cụ thể, ghi rõ đã có/cần tìm') },
      { id: 'audience', name: 'Công chúng và giá trị tin', levels: lv('“Mọi người”', 'Có nhóm công chúng', 'Công chúng cụ thể, giá trị tin được lập luận') },
      { id: 'feasibility', name: 'Khả thi sản xuất', levels: lv('Không nêu nhân vật/hình', 'Có nhân vật/hình nhưng chưa chắc tiếp cận', 'Nhân vật, hình, thời gian khả thi') },
      { id: 'responsibility', name: 'Trách nhiệm nghề nghiệp', levels: lv('Không nêu rủi ro', 'Nêu rủi ro chung', 'Nêu rủi ro cụ thể và cách giảm thiểu') },
    ],
  },
  {
    id: 'rb-verification',
    title: 'Rubric bảng dữ kiện',
    criteria: [
      { id: 'atomic', name: 'Tách khẳng định', levels: lv('Gộp nhiều ý', 'Tách phần lớn', 'Mỗi dòng một khẳng định kiểm chứng được') },
      { id: 'status', name: 'Trạng thái trung thực', levels: lv('Đánh “đã xác nhận” khi chưa đủ', 'Phần lớn hợp lý', 'Mọi trạng thái có căn cứ') },
      { id: 'next', name: 'Kế hoạch xác minh', levels: lv('Không có việc tiếp theo', 'Có việc nhưng thiếu người/hạn', 'Việc cụ thể, người, hạn, ưu tiên') },
      { id: 'reply', name: 'Quyền phản hồi', levels: lv('Không nhắc', 'Có nhắc', 'Có kế hoạch liên hệ và ghi thời điểm') },
    ],
  },
  {
    id: 'rb-interview',
    title: 'Rubric kế hoạch phỏng vấn',
    criteria: [
      { id: 'goal', name: 'Mục tiêu', levels: lv('Không có', 'Chung chung', 'Gắn với khẳng định cụ thể') },
      { id: 'open', name: 'Câu hỏi mở, trung lập', levels: lv('Nhiều câu dẫn dắt/đóng', 'Phần lớn mở', 'Mở, ngắn, trung lập') },
      { id: 'followup', name: 'Follow-up và đối chiếu', levels: lv('Không có', 'Có follow-up', 'Follow-up dựa trên tư liệu đối chiếu') },
      { id: 'ethics', name: 'Đạo đức', levels: lv('Không cân nhắc', 'Có nhắc', 'Cân nhắc cụ thể với nhân vật') },
    ],
  },
  {
    id: 'rb-writing',
    title: 'Rubric viết tin',
    criteria: [
      { id: 'lead', name: 'Thông tin chính đặt đầu', levels: lv('Bị chôn', 'Ở đoạn 2', 'Ngay câu mở đầu') },
      { id: 'accuracy', name: 'Đúng mức chắc chắn', levels: lv('Viết suy đoán như sự thật', 'Có lẫn lộn nhỏ', 'Mọi câu đúng trạng thái xác minh') },
      { id: 'attribution', name: 'Dẫn nguồn', levels: lv('Thiếu', 'Có nhưng động từ thiên kiến', 'Đủ, trung tính') },
      { id: 'headline', name: 'Tiêu đề/sapo', levels: lv('Phóng đại', 'Đúng nhưng mờ', 'Chính xác, rõ') },
    ],
  },
  {
    id: 'rb-visual',
    title: 'Rubric shot list / kịch bản hai cột',
    criteria: [
      { id: 'sequence', name: 'Chuỗi cảnh', levels: lv('Cảnh rời rạc', 'Có chuỗi nhưng ít đa dạng cỡ', 'Chuỗi kể trọn hành động') },
      { id: 'match', name: 'Khớp hình – tiếng', levels: lv('Lời mô tả lại hình hoặc lệch', 'Phần lớn khớp', 'Lời bổ sung điều hình không nói được') },
      { id: 'timing', name: 'Thời lượng', levels: lv('Không kiểm soát', 'Lệch > 10 giây', 'Khớp mục tiêu ± 5 giây') },
      { id: 'sources', name: 'Nguồn tư liệu và đạo đức hình ảnh', levels: lv('Không ghi', 'Ghi một phần', 'Ghi đủ, có lưu ý đạo đức') },
    ],
  },
  {
    id: 'rb-production',
    title: 'Rubric kế hoạch / rundown',
    criteria: [
      { id: 'completeness', name: 'Đầy đủ công việc/mục', levels: lv('Thiếu khâu quan trọng', 'Đủ khâu chính', 'Đủ, có vùng đệm/dự phòng') },
      { id: 'dependencies', name: 'Phụ thuộc và thời gian', levels: lv('Không có', 'Có nhưng mâu thuẫn', 'Hợp lý, không xung đột') },
      { id: 'risk', name: 'Rủi ro', levels: lv('Không có', 'Có, thiếu phương án', 'Có phương án và người theo dõi') },
      { id: 'roles', name: 'Phân công', levels: lv('Không rõ người', 'Có người phụ trách', 'Rõ làm/phối hợp/duyệt') },
    ],
  },
  {
    id: 'rb-analysis',
    title: 'Rubric bài phân tích',
    criteria: [
      { id: 'accuracy', name: 'Hiểu đúng khái niệm', levels: lv('Nhầm khái niệm', 'Đúng phần lớn', 'Đúng và phân biệt rõ') },
      { id: 'reasoning', name: 'Lập luận', levels: lv('Không giải thích', 'Có giải thích', 'Giải thích bằng tiêu chí cụ thể') },
      { id: 'application', name: 'Ứng dụng', levels: lv('Chung chung', 'Có ví dụ', 'Ví dụ cụ thể, khả thi') },
      { id: 'responsibility', name: 'Trách nhiệm nghề nghiệp', levels: lv('Không xét', 'Có nhắc', 'Xét rủi ro và người bị ảnh hưởng') },
    ],
  },
]

export const rubricById = new Map(RUBRICS.map((r) => [r.id, r]))

export const TEMPLATES: Template[] = [
  { id: 'tpl-pitch', title: 'Mẫu pitch đề tài', description: '8 mục: vấn đề, công chúng, góc, giá trị tin, chứng cứ, nhân vật, hình ảnh, rủi ro.', toolPath: '/thuc-hanh/pitch' },
  { id: 'tpl-verification', title: 'Bảng dữ kiện / Verification board', description: 'Khẳng định, nguồn, chứng cứ, trạng thái, mâu thuẫn, việc cần làm.', toolPath: '/thuc-hanh/xac-minh' },
  { id: 'tpl-interview', title: 'Kế hoạch phỏng vấn', description: 'Mục tiêu, câu hỏi mở, follow-up, tư liệu đối chiếu.', toolPath: '/thuc-hanh/phong-van' },
  { id: 'tpl-shotlist', title: 'Shot list', description: 'Cảnh, cỡ cảnh, nội dung, mục đích, âm thanh, thời lượng, nguồn.', toolPath: '/thuc-hanh/kich-ban' },
  { id: 'tpl-script', title: 'Kịch bản hai cột', description: 'Hình | Tiếng, loại VO/SOT/NAT, thời lượng.', toolPath: '/thuc-hanh/kich-ban' },
  { id: 'tpl-rundown', title: 'Rundown', description: 'Slug, loại, thời lượng dự kiến/thực tế, phụ trách, cue, trạng thái.', toolPath: '/thuc-hanh/rundown' },
  { id: 'tpl-plan', title: 'Kế hoạch sản xuất', description: 'Lịch, phụ thuộc, rủi ro, ngân sách minh họa (VND).', toolPath: '/thuc-hanh/ke-hoach' },
  { id: 'tpl-review', title: 'Checklist duyệt', description: 'Nội dung và kỹ thuật trước phát hành.', toolPath: '/thuc-hanh/ho-so' },
]

export const templateById = new Map(TEMPLATES.map((t) => [t.id, t]))

const EXTRA_TERMS: Term[] = [
  { id: 't-mc-x', term: 'Phòng điều khiển', en: 'Control room / gallery', definition: 'Nơi đạo diễn, kỹ thuật, producer điều khiển chương trình trường quay.' },
  { id: 't-multicam', term: 'Đa máy quay', en: 'Multi-camera', definition: 'Sản xuất dùng nhiều máy quay cùng lúc, chuyển cảnh trực tiếp.' },
  { id: 't-log', term: 'Log tư liệu', en: 'Logging', definition: 'Ghi lại nội dung, timecode của tư liệu đã quay để dễ tìm khi viết/dựng.' },
  { id: 't-brief', term: 'Brief', en: 'Brief', definition: 'Văn bản ngắn nêu mục tiêu, công chúng, thời lượng, ràng buộc của một sản phẩm.' },
]

/** Thuật ngữ gộp từ bài học + bổ sung; mỗi mục biết bài nguồn. */
export const GLOSSARY: (Term & { lessonId?: string })[] = [
  ...LESSONS.flatMap((l) => l.terms.map((t) => ({ ...t, lessonId: l.id }))),
  ...EXTRA_TERMS,
].sort((a, b) => a.term.localeCompare(b.term, 'vi'))
