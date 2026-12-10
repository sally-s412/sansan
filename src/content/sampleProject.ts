import { newProject, type Project } from '../lib/schema'

/**
 * Hồ sơ MẪU — chỉ tạo khi người dùng chủ động chọn. Toàn bộ dữ kiện là GIẢ ĐỊNH
 * (trường học, tên người, con số), phục vụ minh họa cách điền.
 */
export function buildSampleProject(id: string, now: string): Project {
  const p = newProject(id, 'Mẫu: Bếp ăn bán trú sau thông báo tăng giá', now)
  p.isSample = true
  p.pitch = {
    problem: 'Khoản tăng 5.000 đồng/suất tiền ăn bán trú ở Trường Tiểu học Hòa An (giả định) được tính từ đâu, và chất lượng bữa ăn có thay đổi không?',
    audience: 'Phụ huynh có con học bán trú ở các trường tiểu học nội thành.',
    angle: 'Đi theo một suất ăn: từ hợp đồng cung cấp thực phẩm đến khay cơm của học sinh.',
    newsValue: 'Ảnh hưởng trực tiếp tới hàng trăm gia đình; thời sự (áp dụng từ học kỳ tới); phụ huynh đang thắc mắc.',
    evidence: 'Đã có: thông báo của trường. Cần: bảng dự toán suất ăn, hợp đồng nhà cung cấp, thực đơn cũ/mới, biên bản họp phụ huynh.',
    characters: 'Hiệu trưởng; đại diện ban phụ huynh; bếp trưởng; nhà cung cấp thực phẩm (nếu đồng ý).',
    visuals: 'Bếp lúc 10:00; chia khay; cân thực phẩm; thực đơn dán ở bảng tin; giờ ăn (không quay mặt học sinh).',
    risks: 'Hình ảnh trẻ em cần đồng ý; dự toán có thể chưa công khai; tránh quy kết “trục lợi” khi chưa có chứng cứ.',
  }
  p.facts = [
    { id: 'f1', claim: 'Tiền ăn tăng 5.000 đồng/suất từ học kỳ tới', source: 'Thông báo của trường', evidence: 'Văn bản thông báo (bản chụp)', status: 'da-xac-nhan', conflict: '', todo: '', owner: 'PV', due: '' },
    { id: 'f2', claim: 'Mức tăng do giá thực phẩm đầu vào tăng', source: 'Hiệu trưởng (phỏng vấn dự kiến)', evidence: 'Chưa có — cần dự toán', status: 'dang-xac-minh', conflict: '', todo: 'Xin bảng dự toán; so sánh với hợp đồng năm trước', owner: 'PV', due: 'Thứ Ba' },
    { id: 'f3', claim: 'Phụ huynh không được hỏi ý kiến', source: 'Nhóm chat phụ huynh', evidence: 'Tin nhắn (chưa rõ người gửi)', status: 'mau-thuan', conflict: 'Trường nói đã họp ban đại diện phụ huynh', todo: 'Xin biên bản họp; hỏi trưởng ban phụ huynh', owner: 'PV', due: 'Thứ Ba' },
  ]
  p.interviews = [
    {
      id: 'i1', interviewee: 'Hiệu trưởng', goal: 'Làm rõ căn cứ tính mức tăng (K2) và quy trình lấy ý kiến (K3).', materials: 'Thông báo; thực đơn cũ/mới; câu hỏi về biên bản họp.',
      questions: [
        { id: 'q1', question: 'Bà có thể giải thích mức tiền ăn mới được tính dựa trên những khoản nào?', followUp: 'Khoản nào tăng nhiều nhất so với năm trước?' },
        { id: 'q2', question: 'Phụ huynh được tham gia vào quyết định này như thế nào?', followUp: 'Biên bản họp đó có thể chia sẻ không?' },
      ],
    },
  ]
  p.shots = [
    { id: 's1', size: 'Toàn', content: 'Bếp lúc 10:00, nhân viên làm việc', purpose: 'Thiết lập không gian', audio: 'NAT xào nấu', durationText: '0:06', source: 'Quay mới', mustHave: true, note: '' },
    { id: 's2', size: 'Trung', content: 'Bếp trưởng chia thức ăn vào khay', purpose: 'Hành động chính', audio: 'NAT', durationText: '0:08', source: 'Quay mới', mustHave: true, note: '' },
    { id: 's3', size: 'Đặc tả', content: 'Khay cơm: phần thịt, rau', purpose: 'Bằng chứng hình ảnh về suất ăn', audio: '', durationText: '0:05', source: 'Quay mới', mustHave: true, note: 'Đúng khay của bếp này' },
    { id: 's4', size: 'Trung', content: 'Xe đẩy khay ra lớp (quay sau lưng)', purpose: 'Chuyển sang giờ ăn', audio: 'NAT', durationText: '0:05', source: 'Quay mới', mustHave: false, note: 'Không quay mặt học sinh' },
  ]
  p.script = [
    { id: 'r1', visual: 'Toàn bếp lúc 10:00', audio: 'Tiếng xào nấu', kind: 'NAT', durationText: '0:03', cg: '', source: 'Quay mới' },
    { id: 'r2', visual: 'Cận khay cơm, đặc tả phần thịt', audio: 'Mỗi ngày, bếp ăn này chuẩn bị gần 600 suất trưa. Từ học kỳ tới, mỗi suất sẽ tăng thêm 5.000 đồng.', kind: 'VO', durationText: '', cg: '', source: 'Quay mới' },
    { id: 'r3', visual: 'Trung cảnh phụ huynh', audio: 'Vào: “Tôi không phản đối tăng…” — Ra: “…miễn là biết tăng vì đâu.”', kind: 'SOT', durationText: '0:09', cg: 'Chị Nguyễn Thị Hoa – phụ huynh (tên giả định)', source: 'Phỏng vấn' },
  ]
  p.rundown = {
    title: 'Bản tin tối (mô phỏng)',
    targetText: '15:00',
    startClock: '19:00:00',
    items: [
      { id: 'd1', slug: 'Chào', type: 'Lời dẫn', plannedText: '0:20', actualText: '', owner: 'Người dẫn', cue: 'Nhạc hiệu kết thúc', status: 'san-sang', flex: 'co-dinh' },
      { id: 'd2', slug: 'Tin ngập úng', type: 'Tin', plannedText: '1:30', actualText: '', owner: 'PV A', cue: '', status: 'san-sang', flex: 'co-gian' },
      { id: 'd3', slug: 'Bếp ăn bán trú', type: 'Phóng sự', plannedText: '3:00', actualText: '', owner: 'PV B', cue: 'Lời dẫn: “…vì sao?”', status: 'chua-san-sang', flex: 'co-dinh' },
      { id: 'd4', slug: 'Quảng cáo', type: 'Quảng cáo', plannedText: '2:00', actualText: '', owner: 'Kỹ thuật', cue: '', status: 'san-sang', flex: 'co-dinh' },
    ],
  }
  p.plan = {
    airDate: '',
    tasks: [
      { id: 't1', name: 'Research, hẹn nhân vật', owner: 'PV', start: '', end: '', dependsOn: [], status: 'chua' },
      { id: 't2', name: 'Quay hiện trường + phỏng vấn', owner: 'PV + Quay phim', start: '', end: '', dependsOn: ['t1'], status: 'chua' },
      { id: 't3', name: 'Log tư liệu, viết kịch bản', owner: 'PV', start: '', end: '', dependsOn: ['t2'], status: 'chua' },
      { id: 't4', name: 'Dựng', owner: 'Dựng', start: '', end: '', dependsOn: ['t3'], status: 'chua' },
      { id: 't5', name: 'Duyệt bản dựng', owner: 'Biên tập', start: '', end: '', dependsOn: ['t4'], status: 'chua' },
    ],
    risks: [{ id: 'k1', description: 'Hiệu trưởng chưa xác nhận lịch', likelihood: 'vua', impact: 'cao', mitigation: 'Hẹn 2 khung giờ; chuẩn bị nhân vật thay thế từ phòng giáo dục', owner: 'Biên tập' }],
    budget: [
      { id: 'b1', item: 'Ngày quay (minh họa)', qty: '1', unitCost: '1.500.000', note: 'Không phải định mức thật' },
      { id: 'b2', item: 'Di chuyển', qty: '2', unitCost: '150.000', note: '' },
    ],
    contingencyPct: '10',
  }
  return p
}
