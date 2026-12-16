import type { Subject } from './types'
/**
 * Blueprint mô phỏng do SanSan đề xuất. Thông báo tuyển dụng chỉ công bố tổng số câu/thời gian,
 * KHÔNG công bố tỷ trọng theo chuyên đề — phân bổ dưới đây là thiết kế luyện tập, không phải cấu trúc đề thật.
 */
export type BlueprintGroup = { id: string; label: string; topics: string[]; perForm: number; /** Số câu trong 1 nhóm bài đọc (English) */ unit?: number }
export type Blueprint = { subject: Subject; version: number; total: number; minutes: number; passMark: number; groups: BlueprintGroup[]; status: 'SANSAN_DESIGN'; officialFormatSource: string }

export const BLUEPRINTS: Record<Subject, Blueprint> = {
  law: {
    subject: 'law', version: 1, total: 60, minutes: 60, passMark: 30, status: 'SANSAN_DESIGN',
    officialFormatSource: 'VOV-2026, VTC-2026: 60 câu / 60 phút, đạt từ 50% số câu',
    groups: [
      { id: 'vc', label: 'Luật Viên chức 2025', topics: ['VC'], perForm: 28 },
      { id: 'td', label: 'Tuyển dụng & quy chế thi', topics: ['TD', 'TT24'], perForm: 8 },
      { id: 'ql', label: 'Vị trí việc làm, đánh giá, kỷ luật', topics: ['VT', 'DG', 'KL'], perForm: 9 },
      { id: 'bc', label: 'Pháp luật báo chí', topics: ['BC'], perForm: 7 },
      { id: 'hp', label: 'Hiến pháp & tổ chức bộ máy', topics: ['HP', 'CP'], perForm: 5 },
      { id: 'dg', label: 'Chủ trương, đường lối & tổ chức ngành', topics: ['NQ14', 'VOV'], perForm: 3 },
    ],
  },
  english: {
    subject: 'english', version: 1, total: 60, minutes: 60, passMark: 30, status: 'SANSAN_DESIGN',
    officialFormatSource: 'VOV-2026, VTC-2026: 60 câu / 60 phút, đạt từ 50% số câu',
    groups: [
      { id: 'grammar', label: 'Ngữ pháp', topics: ['grammar'], perForm: 16 },
      { id: 'vocabulary', label: 'Từ vựng & collocations', topics: ['vocabulary'], perForm: 14 },
      { id: 'error', label: 'Nhận diện lỗi sai', topics: ['error'], perForm: 8 },
      { id: 'reading', label: 'Đọc hiểu (3 bài × 4 câu)', topics: ['reading'], perForm: 12, unit: 4 },
      { id: 'cloze', label: 'Điền từ (2 đoạn × 5 câu)', topics: ['cloze'], perForm: 10, unit: 5 },
    ],
  },
}

export const SIMULATION_LABEL = 'Đề mô phỏng do SanSan biên soạn theo format công bố; không phải đề thật/đề chính thức.'
