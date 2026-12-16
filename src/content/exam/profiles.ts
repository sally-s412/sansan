/**
 * Exam Profile = cơ quan + kỳ tuyển dụng + vị trí việc làm.
 * Căn cứ: bài đăng chính thức trên vov.gov.vn (đọc ngày 16/12/2026). SanSan không xác định thay
 * Hội đồng việc người học có đủ điều kiện dự tuyển hay được miễn thi ngoại ngữ.
 */
export type Agency = 'VTC' | 'VOV' | 'CHUNG'
export type Round2Track = 'editor' | 'reporter' | 'radio' | 'admin' | 'copyright' | 'none'

export type RecruitmentNotice = {
  id: string
  agency: Exclude<Agency, 'CHUNG'>
  title: string
  basis: string
  url: string
  checkedAt: string
  filingWindow: string
  positions: string
}

export const NOTICES: RecruitmentNotice[] = [
  {
    id: 'VTC-2026',
    agency: 'VTC',
    title: 'Báo Điện tử VTC News tuyển dụng 10 viên chức năm 2026',
    basis: 'Thông báo số 43-TB/VTC News ngày 10/12/2026 (theo bài đăng trên Cổng TTĐT Đài Tiếng nói Việt Nam)',
    url: 'https://vov.gov.vn/bao-dien-tu-vtc-news-tuyen-dung-bien-tap-vien-phong-vien-va-ky-su-dtnew-1178815',
    checkedAt: '16/12/2026',
    filingWindow: '11/12/2026 – hết ngày 10/01/2027',
    positions: '5 biên tập viên hạng III, 3 phóng viên hạng III, 1 chuyên viên về tổng hợp, 1 kỹ sư hạng III',
  },
  {
    id: 'VOV-2026',
    agency: 'VOV',
    title: 'Đài Tiếng nói Việt Nam tuyển dụng 23 viên chức năm 2026',
    basis: 'Kế hoạch số 26-KH/TNVN ngày 28/10/2026 của Tổng Giám đốc Đài TNVN (theo bài đăng trên Cổng TTĐT Đài Tiếng nói Việt Nam)',
    url: 'https://vov.gov.vn/dai-tieng-noi-viet-nam-tuyen-dung-23-vien-chuc-nam-2026-dtnew-1173632',
    checkedAt: '16/12/2026',
    filingWindow: '07/11/2026 – hết ngày 07/12/2026 (đã hết hạn nhận hồ sơ)',
    positions: 'Phóng viên, biên tập viên hạng III; chuyên viên về tổng hợp (bản quyền), chuyên viên tài chính, kế toán viên; kỹ sư hạng III, kỹ thuật viên hạng IV',
  },
]

/** Format chung đã công bố trong cả hai thông báo (đối chiếu 16/12/2026). */
export const OFFICIAL_FORMAT = {
  round1: {
    law: { questions: 60, minutes: 60, content: 'Pháp luật viên chức; chủ trương, đường lối của Đảng; chính sách, pháp luật về ngành, lĩnh vực tuyển dụng.' },
    english: { questions: 60, minutes: 60, content: 'Tiếng Anh theo yêu cầu của vị trí việc làm.' },
    passRule: 'Trả lời đúng từ 50% số câu trở lên ở TỪNG phần thi (30/60) mới được dự vòng 2. Không cộng hai phần để bù nhau.',
    notes: 'Thi trắc nghiệm trên máy vi tính; kết quả thông báo ngay sau khi làm bài, không phúc khảo vòng 1.',
  },
  round2: {
    forms: 'Thực hành HOẶC kết hợp thi viết và phỏng vấn — tùy vị trí, theo quyết định của đơn vị.',
    writtenMinutes: 180,
    writtenNote: '180 phút, không kể thời gian chép đề.',
    interviewMinutes: 30,
    interviewPrepMinutes: 15,
    interviewContent: 'Năng lực tư duy, giao tiếp, phán đoán tình huống, học hỏi và phát triển, diễn đạt, thái độ, tính cách và năng lực khác theo vị trí.',
    practiceNote: 'Thời gian thi thực hành do người đứng đầu đơn vị tuyển dụng quyết định.',
    scale: 100,
    weights: { written: 0.7, interview: 0.3 },
    passRule: 'Từ 50 điểm trở lên; nếu thi kết hợp phải dự đủ cả hai bài và đạt từ 50% điểm tối đa ở MỖI bài. Điểm đạt chưa đồng nghĩa trúng tuyển: còn xét theo thứ tự điểm trong chỉ tiêu và điểm ưu tiên.',
  },
  englishExemption: 'Hai thông báo liệt kê các trường hợp miễn thi ngoại ngữ (bằng chuyên ngành ngoại ngữ, học ở nước ngoài/bằng ngoại ngữ được công nhận, chuẩn đầu ra ngoại ngữ đáp ứng vị trí; VOV có thêm trường hợp tiếng dân tộc thiểu số). Việc miễn do Hội đồng xét theo hồ sơ — SanSan không tự kết luận.',
  unknown: 'Thông báo công khai chưa nêu tỷ trọng câu theo chuyên đề, số câu đọc hiểu/điền từ, cấu trúc từng phần bài viết hay giao diện phần mềm thi.',
}

export type ExamProfile = {
  id: string
  agency: Agency
  agencyName: string
  position: string
  noticeId: string | null
  track: Round2Track
  /** Các chủ đề Kiến thức chung nên ưu tiên ôn thêm (ngoài phần chung). */
  focusTopics: string[]
  round2Note: string
  /** Vị trí không có lộ trình vòng 2 trong SanSan. */
  round2Available: boolean
}

export const PROFILES: ExamProfile[] = [
  { id: 'vtc-btv', agency: 'VTC', agencyName: 'VTC News', position: 'Biên tập viên hạng III', noticeId: 'VTC-2026', track: 'editor', focusTopics: ['BC', 'VOV'], round2Available: true, round2Note: 'Biên tập bản thảo, tiêu đề – sapo, nhận diện lỗi pháp lý/đạo đức, kiểm chứng số liệu, biên tập đa nền tảng.' },
  { id: 'vtc-pv', agency: 'VTC', agencyName: 'VTC News', position: 'Phóng viên hạng III', noticeId: 'VTC-2026', track: 'reporter', focusTopics: ['BC', 'VOV'], round2Available: true, round2Note: 'Tin nhanh từ fact sheet, chọn góc tiếp cận, câu hỏi phỏng vấn, xác minh nguồn trái ngược, cải chính.' },
  { id: 'vtc-cvth', agency: 'VTC', agencyName: 'VTC News', position: 'Chuyên viên về tổng hợp', noticeId: 'VTC-2026', track: 'admin', focusTopics: ['BC', 'VC'], round2Available: true, round2Note: 'Thông báo yêu cầu am hiểu pháp luật truyền thông, quảng cáo, báo chí; quản lý hợp đồng truyền thông, quảng cáo, tài trợ; hành chính văn phòng. Chưa có đề cương vòng 2 — SanSan chỉ cung cấp tình huống luyện tập.' },
  { id: 'vov-pv', agency: 'VOV', agencyName: 'VOV', position: 'Phóng viên hạng III (VOV2, VOV4, Báo điện tử VOV…)', noticeId: 'VOV-2026', track: 'radio', focusTopics: ['VOV', 'BC'], round2Available: true, round2Note: 'Phóng sự/tin phát thanh, kịch bản, lời dẫn, cue âm thanh, ngôn ngữ nói, phối hợp đa nền tảng.' },
  { id: 'vov-btv', agency: 'VOV', agencyName: 'VOV', position: 'Biên tập viên hạng III', noticeId: 'VOV-2026', track: 'editor', focusTopics: ['VOV', 'BC'], round2Available: true, round2Note: 'Biên tập nội dung phát thanh/đa nền tảng. Vị trí tiếng Ê Đê/Gia Rai có yêu cầu riêng về tiếng dân tộc — SanSan chưa có học liệu cho phần này.' },
  { id: 'vov-cvbq', agency: 'VOV', agencyName: 'VOV', position: 'Chuyên viên về tổng hợp (bản quyền)', noticeId: 'VOV-2026', track: 'copyright', focusTopics: ['BC', 'VC'], round2Available: true, round2Note: 'Thông báo yêu cầu bằng Luật hoặc chuyên ngành pháp luật kinh tế/kinh doanh. Chưa có đề cương vòng 2 — SanSan chỉ có tình huống bản quyền, hợp đồng luyện tập.' },
  { id: 'khac', agency: 'CHUNG', agencyName: 'VOV / VTC News', position: 'Vị trí khác (kỹ sư, kỹ thuật viên, kế toán…)', noticeId: null, track: 'none', focusTopics: ['VC', 'TD'], round2Available: false, round2Note: 'SanSan không có học liệu nghiệp vụ chuyên ngành kỹ thuật/tài chính; chỉ hỗ trợ vòng 1. Không áp đề phóng viên cho vị trí này.' },
  { id: 'chung', agency: 'CHUNG', agencyName: 'Ôn chung', position: 'Ôn chung VOV và VTC News', noticeId: null, track: 'reporter', focusTopics: ['VC', 'BC'], round2Available: true, round2Note: 'Luyện tất cả đề vòng 2 về báo chí; chưa gắn với vị trí cụ thể.' },
]

export const DEFAULT_PROFILE_ID = 'chung'
export const profileById = (id: string | undefined | null): ExamProfile => PROFILES.find((p) => p.id === id) ?? PROFILES.find((p) => p.id === DEFAULT_PROFILE_ID)!
export const noticeOf = (p: ExamProfile) => NOTICES.find((n) => n.id === p.noticeId) ?? null
export const TRACK_LABEL: Record<Round2Track, string> = {
  editor: 'Biên tập viên', reporter: 'Phóng viên', radio: 'Phát thanh / VOV', admin: 'Chuyên viên tổng hợp', copyright: 'Bản quyền', none: 'Không có vòng 2 trong SanSan',
}
