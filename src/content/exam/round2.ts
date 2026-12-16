/**
 * Vòng 2 — đề viết, bài kỹ năng và bộ câu phỏng vấn. Toàn bộ tình huống, số liệu, nhân vật là GIẢ ĐỊNH
 * do SanSan biên soạn; không phải đề của Hội đồng tuyển dụng. Phân bố điểm/thời gian là đề xuất luyện tập.
 * Khi chưa tra được điều khoản cụ thể, đề yêu cầu người học tự nêu căn cứ thay vì gắn số điều.
 */
import { WRITING_V1, INTERVIEW_V1, V1_META, type WritingTask } from './writing'
import type { Round2Track } from './profiles'

const criteria = (items: [string, number, string][]) => items.map(([label, points, guidance]) => ({ label, points, guidance }))

const COMPOSITE: WritingTask[] = [
{
 id: 'W08', kind: 'composite', tracks: ['editor'], title: 'Đề tổng hợp 180 phút — Biên tập viên báo điện tử', format: 'Bài viết 180 phút', minutes: 180,
 scenario: 'Tình huống giả định: Bạn là biên tập viên trực ca tối của một báo điện tử. Phóng viên gửi bản thảo về việc một quận thí điểm thu phí đỗ xe theo giờ bằng ứng dụng. Bản thảo có lỗi số liệu, tiêu đề giật, dùng ảnh trẻ em không che mặt và chỉ có một nguồn. Bạn phải biên tập để đăng lúc 21h, lên kế hoạch phân phối đa nền tảng và trả lời phản ánh của một bạn đọc.',
 materials: [
  { title: 'Tài liệu 1 — Bản thảo phóng viên (giả định)', body: 'TIÊU ĐỀ: “Sốc: Từ mai người dân quận K phải trả 50.000 đồng mỗi giờ đỗ xe!”\nSAPO: Toàn bộ 120 tuyến phố quận K sẽ thu phí đỗ xe qua ứng dụng từ ngày mai, khiến người dân vô cùng bức xúc.\nTHÂN: Theo một cán bộ giấu tên, mức phí 50.000 đồng/giờ áp dụng cho mọi loại xe. Ứng dụng đã được tải 1 triệu lần. Nhiều người cho rằng đây là cách “tận thu”. (Kèm ảnh một nhóm học sinh tiểu học đứng cạnh bãi xe, rõ mặt, chưa xin phép.)' },
  { title: 'Tài liệu 2 — Thông cáo của UBND quận K (giả định)', body: 'Từ 01/01, thí điểm thu phí đỗ xe ô tô theo giờ bằng ứng dụng tại 12 tuyến phố trong 6 tháng. Mức thu 25.000 đồng/giờ (ô tô dưới 9 chỗ), 35.000 đồng/giờ (ô tô từ 9 chỗ). Xe máy không thuộc phạm vi thí điểm. Người dân vẫn có thể trả tiền mặt tại 4 điểm hỗ trợ. Ứng dụng được tải 12.400 lần trong tuần chạy thử. Quận sẽ đánh giá sau 3 tháng.' },
  { title: 'Tài liệu 3 — Phản ánh bạn đọc (giả định)', body: '“Báo các bạn viết sai mức phí, làm tôi hoảng. Tôi đi xe máy có phải trả không? Sao lại đăng ảnh con tôi mà không hỏi?”' },
 ],
 sections: [
  { title: 'Phần 1 — Biên tập lại bài', points: 35, minutes: 60, task: 'Viết lại tiêu đề, sapo và thân bài 300–400 chữ, đúng dữ kiện thông cáo, có nguồn rõ ràng, tách ý kiến khỏi dữ kiện.' },
  { title: 'Phần 2 — Bảng lỗi và căn cứ xử lý', points: 25, minutes: 40, task: 'Lập bảng tối thiểu 6 lỗi (dữ kiện, tiêu đề, nguồn, ảnh, ngôn ngữ, phạm vi), nêu cách sửa và căn cứ nghề nghiệp/pháp lý bạn sẽ đối chiếu (tự nêu văn bản, không bịa số điều).' },
  { title: 'Phần 3 — Kế hoạch xuất bản đa nền tảng', points: 25, minutes: 50, task: 'Lập kế hoạch đăng web, video dọc 45 giây và thông báo đẩy; nêu người duyệt, mốc giờ, thông tin còn thiếu và 4 câu hỏi gửi UBND quận.' },
  { title: 'Phần 4 — Phản hồi bạn đọc', points: 15, minutes: 20, task: 'Viết thư phản hồi 120–180 chữ: thừa nhận lỗi nếu có, cung cấp thông tin đúng, xử lý việc dùng ảnh.' },
 ],
 instructions: ['Đọc kỹ 3 tài liệu; mọi dữ kiện phải lấy từ tài liệu 2 hoặc ghi rõ là cần xác minh.', 'Làm lần lượt 4 phần; dành khoảng 10 phút cuối để soát lỗi.', 'Không dùng ảnh trẻ em rõ mặt khi chưa có sự đồng ý của cha mẹ/người giám hộ.'],
 criteria: criteria([['Biên tập bài (Phần 1)', 35, 'Đúng 12 tuyến, ô tô, 25.000/35.000 đồng/giờ, 6 tháng, 4 điểm tiền mặt, 12.400 lượt tải; tiêu đề trung tính.'], ['Nhận diện lỗi (Phần 2)', 25, 'Phát hiện phóng đại phạm vi, sai số, nguồn giấu tên không cần thiết, ảnh trẻ em, cảm xúc gán cho “người dân”.'], ['Kế hoạch đa nền tảng (Phần 3)', 25, 'Mốc thời gian, phân vai duyệt, cấu trúc riêng từng nền tảng, câu hỏi xác minh đúng trọng tâm.'], ['Phản hồi bạn đọc (Phần 4)', 15, 'Lịch sự, đúng thông tin xe máy không thuộc thí điểm, cam kết xử lý ảnh.']]),
 sample: 'Phần 1 — Tiêu đề: “Quận K thí điểm thu phí đỗ ô tô theo giờ qua ứng dụng tại 12 tuyến phố”. Sapo: Từ 01/01, quận K thí điểm trong 6 tháng việc thu phí đỗ ô tô theo giờ bằng ứng dụng tại 12 tuyến phố; xe máy không thuộc phạm vi thí điểm. Thân: nêu mức 25.000 đồng/giờ (dưới 9 chỗ), 35.000 đồng/giờ (từ 9 chỗ) theo thông cáo của UBND quận; 4 điểm hỗ trợ trả tiền mặt; 12.400 lượt tải trong tuần chạy thử; quận đánh giá sau 3 tháng. Ý kiến người dân (nếu có) đặt sau, ghi rõ là ý kiến.\nPhần 2 — Lỗi: (1) 120 tuyến → 12 tuyến; (2) 50.000 → 25.000/35.000; (3) “mọi loại xe” → chỉ ô tô; (4) 1 triệu lượt tải → 12.400; (5) tiêu đề “Sốc”, “tận thu” giật gân; (6) nguồn giấu tên trong khi có thông cáo chính thức; (7) ảnh trẻ em rõ mặt chưa có đồng ý; (8) gán “vô cùng bức xúc” cho toàn bộ người dân.\nPhần 3 — 20h00 BTV chốt bản, 20h30 thư ký tòa soạn duyệt, 21h00 đăng web; video dọc dựng từ dữ kiện đã duyệt, không dùng ảnh trẻ em; push chỉ nêu 12 tuyến, ô tô, mức phí. Câu hỏi: tiêu chí chọn 12 tuyến? cách xử lý khi ứng dụng lỗi? tiêu chí đánh giá sau 3 tháng? kế hoạch mở rộng?\nPhần 4 — Cảm ơn bạn đọc; xin lỗi về sai sót nếu bài đã đăng; xe máy không thuộc phạm vi thí điểm; ảnh đã được gỡ/che mặt và tòa soạn sẽ rà soát quy trình.',
 tips: ['Viết đủ 4 phần trước, đánh bóng câu chữ sau.', 'Mỗi con số trong bài phải truy được về tài liệu 2.'],
},
{
 id: 'W09', kind: 'composite', tracks: ['reporter'], title: 'Đề tổng hợp 180 phút — Phóng viên tin tức', format: 'Bài viết 180 phút', minutes: 180,
 scenario: 'Tình huống giả định: Chiều thứ Sáu, một kho chứa hàng tại khu công nghiệp H xảy ra cháy. Bạn được giao đưa tin nhanh, cập nhật khi có thông tin mới và đề xuất bài phân tích sau sự việc. Trên mạng xuất hiện thông tin chưa kiểm chứng về thương vong.',
 materials: [
  { title: 'Tài liệu 1 — Thông tin ban đầu từ lực lượng chữa cháy (giả định), 15h40', body: 'Khoảng 14h50, cháy tại kho chứa bao bì giấy của Công ty P trong KCN H. 6 xe chữa cháy được điều động. 30 công nhân đã sơ tán. Chưa ghi nhận thương vong. Nguyên nhân đang được xác minh.' },
  { title: 'Tài liệu 2 — Bài đăng mạng xã hội (giả định), 15h55', body: '“Cháy lớn ở KCN H, nghe nói 3 người mắc kẹt!!!” — tài khoản cá nhân, ảnh khói đen chụp từ xa, không rõ thời điểm.' },
  { title: 'Tài liệu 3 — Cập nhật (giả định), 17h10', body: 'Lực lượng chữa cháy: đám cháy được khống chế lúc 16h45. Không có người mắc kẹt. 2 công nhân được đưa đi kiểm tra sức khỏe do ngạt khói nhẹ, đã ổn định. Diện tích kho bị cháy khoảng 800 m² (ước tính ban đầu).' },
  { title: 'Tài liệu 4 — Phát biểu đại diện Công ty P (giả định)', body: '“Chúng tôi phối hợp với cơ quan chức năng và sẽ thông tin khi có kết luận. Hoạt động sản xuất ở các xưởng khác vẫn bình thường.”' },
 ],
 sections: [
  { title: 'Phần 1 — Tin nhanh lúc 16h00', points: 25, minutes: 35, task: 'Viết tin 200–260 chữ chỉ dựa trên thông tin có tại thời điểm 16h00; xử lý bài đăng mạng xã hội đúng cách.' },
  { title: 'Phần 2 — Cập nhật tin lúc 17h15', points: 20, minutes: 30, task: 'Viết bản cập nhật, ghi chú phiên bản (giờ cập nhật, điểm mới) và nêu cách xử lý nếu bản 16h00 đã đăng thông tin cần sửa.' },
  { title: 'Phần 3 — Kế hoạch tác nghiệp và phỏng vấn', points: 25, minutes: 45, task: 'Lập danh sách nguồn (chính thức, độc lập, người trong cuộc), 8 câu hỏi cho 3 nhóm nguồn, lưu ý an toàn khi tác nghiệp hiện trường và bảo vệ nguồn.' },
  { title: 'Phần 4 — Bài phân tích 450–550 chữ', points: 30, minutes: 60, task: 'Đề xuất góc tiếp cận về an toàn cháy nổ tại kho hàng KCN; nêu rõ những dữ kiện còn phải xác minh trước khi đăng.' },
 ],
 instructions: ['Không đưa thông tin thương vong chưa được cơ quan có thẩm quyền xác nhận.', 'Ghi rõ nguồn và thời điểm của từng thông tin.', 'Dành 10 phút cuối soát lỗi số liệu và giờ.'],
 criteria: criteria([['Tin nhanh (Phần 1)', 25, 'Đúng giờ, địa điểm, 6 xe, 30 người sơ tán, “chưa ghi nhận thương vong”; không lặp tin đồn.'], ['Cập nhật (Phần 2)', 20, 'Khống chế 16h45, không người mắc kẹt, 2 người ngạt khói nhẹ đã ổn định; ghi chú phiên bản minh bạch.'], ['Tác nghiệp & phỏng vấn (Phần 3)', 25, 'Nguồn đa dạng, câu hỏi mở, không dẫn dắt; an toàn hiện trường; tôn trọng người bị ảnh hưởng.'], ['Phân tích (Phần 4)', 30, 'Góc rõ, lập luận dựa trên dữ kiện, nêu giới hạn thông tin; không kết luận nguyên nhân trước cơ quan chức năng.']]),
 sample: 'Phần 1 — “Cháy kho bao bì tại KCN H, 30 công nhân sơ tán”. Khoảng 14h50 chiều nay, kho chứa bao bì giấy của Công ty P tại KCN H bốc cháy. Theo lực lượng chữa cháy, 6 xe chữa cháy đã được điều động; 30 công nhân đã sơ tán; đến 15h40 chưa ghi nhận thương vong. Nguyên nhân đang được xác minh. (Không dẫn bài đăng “3 người mắc kẹt” vì chưa được xác nhận; có thể ghi: “thông tin về người mắc kẹt lan truyền trên mạng chưa được cơ quan chức năng xác nhận” nếu cần trấn an.)\nPhần 2 — Cập nhật 17h15: khống chế lúc 16h45; không có người mắc kẹt; 2 công nhân ngạt khói nhẹ đã ổn định; diện tích cháy ước khoảng 800 m² (ước tính ban đầu). Ghi chú: “Bài cập nhật lúc 17h15 với thông tin mới từ lực lượng chữa cháy.”\nPhần 3 — Nguồn: lực lượng chữa cháy, ban quản lý KCN, Công ty P, công nhân, chuyên gia PCCC. Câu hỏi mẫu: Hệ thống báo cháy hoạt động thế nào? Lần kiểm tra PCCC gần nhất? Phương án hỗ trợ công nhân?\nPhần 4 — Góc: “Kho bao bì trong KCN: điểm nóng về rủi ro cháy?” — chỉ nêu số liệu đã xác minh, tránh kết luận nguyên nhân.',
 tips: ['Tin nhanh đúng hơn tin nhanh nhất.', 'Mỗi bản cập nhật cần nói rõ cái gì mới.'],
},
{
 id: 'W10', kind: 'composite', tracks: ['radio'], title: 'Đề tổng hợp 180 phút — Phóng viên/biên tập viên phát thanh', format: 'Bài viết 180 phút', minutes: 180,
 scenario: 'Tình huống giả định: Bạn thực hiện phóng sự phát thanh 3 phút cho chương trình thời sự về dự án cấp nước sạch tại xã vùng cao M. Sau đó chuyển thể nội dung cho báo điện tử và mạng xã hội của Đài.',
 materials: [
  { title: 'Tài liệu 1 — Ghi chép thực địa (giả định)', body: 'Xã M có 5 thôn; 3 thôn đã có nước máy từ tháng 9, 2 thôn đang thi công, dự kiến xong quý II năm sau (theo Ban quản lý dự án). Chị L (thôn 1): trước đây mất khoảng 1 giờ mỗi ngày để gánh nước. Ông T, trưởng thôn 4: lo đường ống qua sườn đồi dễ sạt vào mùa mưa. Trạm y tế xã: chưa có số liệu so sánh bệnh đường ruột trước/sau.' },
  { title: 'Tài liệu 2 — Danh sách âm thanh đã ghi (giả định)', body: 'NAT1: tiếng nước chảy từ vòi ở nhà chị L (12 giây). NAT2: tiếng trẻ em đùa ở sân trường gần bể nước (8 giây). SOT1: chị L (18 giây). SOT2: ông T (20 giây). SOT3: đại diện Ban quản lý dự án (15 giây).' },
  { title: 'Tài liệu 3 — Đề nghị của nhân vật (giả định)', body: 'Sau khi phỏng vấn, ông T đề nghị không nêu tên đầy đủ vì sợ bị cho là “phàn nàn”.' },
 ],
 sections: [
  { title: 'Phần 1 — Kịch bản phóng sự 3 phút', points: 40, minutes: 75, task: 'Viết kịch bản hai cột (lời dẫn/lời bình — âm thanh, thời lượng), dùng các cue NAT/SOT phù hợp, tổng 2:50–3:10.' },
  { title: 'Phần 2 — Tin phát thanh 60 giây', points: 20, minutes: 30, task: 'Viết tin 60 giây (khoảng 150–170 âm tiết đọc), ngôn ngữ nói, câu ngắn, số liệu dễ nghe.' },
  { title: 'Phần 3 — Chuyển thể đa nền tảng', points: 20, minutes: 40, task: 'Viết bài web 280–350 chữ và một bài đăng mạng xã hội 60–80 chữ dẫn về bài phát thanh.' },
  { title: 'Phần 4 — Xử lý đề nghị của nhân vật', points: 20, minutes: 25, task: 'Phân tích cách đáp ứng đề nghị của ông T mà vẫn bảo đảm chính xác và cân bằng; nêu điều cần trao đổi với biên tập.' },
 ],
 instructions: ['Viết cho tai nghe: một ý mỗi câu, tránh đọc dãy số dài.', 'Không dựng âm thanh như thể ghi thật nếu tài liệu 2 không có.', 'Không suy diễn hiệu quả sức khỏe khi trạm y tế chưa có số liệu.'],
 criteria: criteria([['Kịch bản phóng sự', 40, 'Mở bằng NAT phù hợp, cấu trúc rõ, thời lượng hợp lý, cân bằng lợi ích và lo ngại sạt lở, nguồn rõ.'], ['Tin 60 giây', 20, 'Đúng 3/5 thôn, dự kiến quý II; câu ngắn; số liệu tròn và có nguồn.'], ['Đa nền tảng', 20, 'Cấu trúc web khác cấu trúc phát thanh; bài mạng xã hội không giật tít.'], ['Đạo đức – nguồn tin', 20, 'Cân nhắc nêu tên rút gọn/chức danh, giải thích với biên tập, không cắt ghép làm sai ý.']]),
 sample: 'Phần 1 — [NAT1 nước chảy 0:00–0:06, hạ nền] Lời dẫn: “Ở thôn 1, xã M, tiếng nước chảy từ vòi giờ đã thành quen…” [SOT1 chị L, 0:18] → Lời bình: 3 trong 5 thôn có nước máy từ tháng 9; 2 thôn còn lại dự kiến xong quý II năm sau, theo Ban quản lý dự án [SOT3 0:15] → Lo ngại: [SOT2 ông T 0:20] đường ống qua sườn đồi → Lời bình: Ban quản lý dự án cần trả lời phương án mùa mưa (câu hỏi bổ sung) → Kết: trạm y tế chưa có số liệu so sánh — điều cần theo dõi.\nPhần 2 — “Ba trong năm thôn của xã vùng cao M đã có nước máy…” (khoảng 160 âm tiết).\nPhần 4 — Có thể giới thiệu “ông T, trưởng một thôn đang thi công” nếu biên tập đồng ý; giải thích với nhân vật mục đích; không đổi nội dung phát ngôn.',
 tips: ['Đọc thành tiếng kịch bản để ước thời lượng.', 'Mỗi SOT nên làm một việc: chứng thực, giải thích hoặc phản biện.'],
},
{
 id: 'W11', kind: 'composite', tracks: ['admin'], title: 'Đề tổng hợp 180 phút — Chuyên viên tổng hợp (hợp đồng truyền thông, quảng cáo)', format: 'Bài viết 180 phút', minutes: 180,
 scenario: 'Tình huống giả định: Một doanh nghiệp đề nghị tài trợ chuyên mục “Sống xanh” trên báo điện tử trong 6 tháng. Dự thảo hợp đồng do doanh nghiệp gửi có điều khoản cho phép họ “duyệt nội dung trước khi đăng” và yêu cầu không ghi nhãn quảng cáo. Bạn được giao rà soát, soạn văn bản phúc đáp và kế hoạch phối hợp nội bộ.',
 materials: [
  { title: 'Tài liệu 1 — Trích dự thảo hợp đồng (giả định)', body: 'Điều 3: Bên B (doanh nghiệp) được duyệt toàn bộ bài viết thuộc chuyên mục trước khi xuất bản. Điều 5: Nội dung tài trợ trình bày như bài viết thông thường, không gắn nhãn “quảng cáo” hay “tài trợ”. Điều 7: Bên A (tòa soạn) bồi thường 100% giá trị hợp đồng nếu đăng bất kỳ thông tin bất lợi nào về Bên B trong thời gian hợp đồng.' },
  { title: 'Tài liệu 2 — Yêu cầu của lãnh đạo (giả định)', body: 'Giữ quan hệ với nhà tài trợ nhưng bảo đảm độc lập biên tập và tuân thủ pháp luật về báo chí, quảng cáo. Trình phương án trong 3 ngày làm việc.' },
 ],
 sections: [
  { title: 'Phần 1 — Rà soát rủi ro hợp đồng', points: 35, minutes: 60, task: 'Phân tích rủi ro pháp lý, đạo đức nghề nghiệp và uy tín của Điều 3, 5, 7; đề xuất điều khoản thay thế. Nêu văn bản pháp luật bạn sẽ tra cứu để đối chiếu (không cần ghi số điều nếu chưa chắc).' },
  { title: 'Phần 2 — Công văn phúc đáp doanh nghiệp', points: 25, minutes: 45, task: 'Soạn công văn đúng thể thức hành chính cơ bản (số, trích yếu, kính gửi, nội dung, nơi nhận), lịch sự, nêu rõ nguyên tắc.' },
  { title: 'Phần 3 — Kế hoạch phối hợp nội bộ', points: 25, minutes: 45, task: 'Phân công Ban Thư ký, Ban Kinh tế, bộ phận pháp chế, kế toán; mốc thời gian; quy trình kiểm soát nội dung tài trợ.' },
  { title: 'Phần 4 — Tờ trình ngắn', points: 15, minutes: 20, task: 'Viết tờ trình 150–200 chữ trình lãnh đạo phương án khuyến nghị.' },
 ],
 instructions: ['Chưa có đề cương chính thức cho vị trí này — đây là tình huống luyện tập do SanSan biên soạn.', 'Phân biệt rõ nội dung báo chí và nội dung quảng cáo/tài trợ.', 'Không tự ghi số điều luật nếu chưa đối chiếu văn bản.'],
 criteria: criteria([['Rà soát rủi ro', 35, 'Nhận diện xâm phạm độc lập biên tập (Điều 3), thiếu minh bạch quảng cáo (Điều 5), điều khoản phạt bất hợp lý (Điều 7); đề xuất thay thế khả thi.'], ['Công văn', 25, 'Đủ thành phần thể thức; giọng văn hợp tác nhưng dứt khoát về nguyên tắc.'], ['Phối hợp nội bộ', 25, 'Phân vai, mốc, quy trình kiểm soát, lưu hồ sơ hợp đồng.'], ['Tờ trình', 15, 'Ngắn, có khuyến nghị và phương án dự phòng.']]),
 sample: 'Phần 1 — Điều 3 trao quyền duyệt nội dung cho nhà tài trợ → đề xuất: nhà tài trợ chỉ được góp ý thông tin về sản phẩm của mình; quyền quyết định biên tập thuộc tòa soạn. Điều 5 không gắn nhãn → đề xuất: nội dung tài trợ phải ghi rõ “Nội dung tài trợ”/“Quảng cáo” và tách khỏi tin tức. Điều 7 cấm thông tin bất lợi → bỏ; thay bằng cơ chế phản hồi, cải chính theo quy định. Văn bản cần tra: Luật Báo chí 2025, Luật Quảng cáo hiện hành và văn bản hướng dẫn, quy chế nội bộ về hợp tác.\nPhần 2 — Công văn: cảm ơn đề nghị; khẳng định nguyên tắc độc lập biên tập và minh bạch quảng cáo; đề xuất sửa 3 điều; đề nghị họp trong tuần.\nPhần 3 — Ban Thư ký tòa soạn kiểm soát nội dung; pháp chế rà soát hợp đồng trong 2 ngày; kế toán kiểm tra điều khoản thanh toán.\nPhần 4 — Khuyến nghị ký nếu đối tác đồng ý sửa 3 điều; nếu không, từ chối.',
 tips: ['Viết rõ “vì sao” trước “đề xuất gì”.', 'Một văn bản hành chính tốt có thể đọc hiểu chỉ qua trích yếu và đoạn đầu.'],
},
{
 id: 'W12', kind: 'composite', tracks: ['copyright'], title: 'Đề tổng hợp 180 phút — Chuyên viên bản quyền nội dung', format: 'Bài viết 180 phút', minutes: 180,
 scenario: 'Tình huống giả định: Bộ phận bản quyền của một đài phát thanh – đa nền tảng phát hiện một kênh video tải lại nguyên vẹn 15 chương trình của Đài kèm quảng cáo; đồng thời giấy phép sử dụng một bản nhạc nền sắp hết hạn và một đối tác xin khai thác kho tư liệu.',
 materials: [
  { title: 'Tài liệu 1 — Báo cáo phát hiện (giả định)', body: 'Kênh V đăng 15 chương trình phát thanh của Đài (có logo Đài) dưới dạng video ảnh tĩnh, bật kiếm tiền. Lượt xem cộng dồn khoảng 210.000. Kênh ghi “nguồn: sưu tầm”.' },
  { title: 'Tài liệu 2 — Giấy phép nhạc (giả định)', body: 'Bản nhạc nền chương trình “Chào buổi sáng” được cấp phép sử dụng trên sóng phát thanh đến 31/12, không bao gồm nền tảng số. Chương trình đang được đăng lại trên website và ứng dụng của Đài.' },
  { title: 'Tài liệu 3 — Đề nghị của đối tác (giả định)', body: 'Một công ty truyền thông xin sử dụng 50 đoạn tư liệu âm thanh để làm podcast thương mại, đề nghị miễn phí đổi lại “quảng bá thương hiệu Đài”.' },
 ],
 sections: [
  { title: 'Phần 1 — Phân tích quyền và rủi ro', points: 35, minutes: 60, task: 'Xác định chủ thể quyền, phạm vi quyền, hành vi có dấu hiệu vi phạm ở cả 3 tài liệu (kể cả rủi ro của chính Đài ở tài liệu 2).' },
  { title: 'Phần 2 — Quy trình xử lý vi phạm và văn bản đề nghị gỡ', points: 30, minutes: 55, task: 'Lập quy trình (thu thập chứng cứ, thông báo nền tảng, liên hệ chủ kênh, báo cáo lãnh đạo) và soạn thư đề nghị gỡ nội dung gửi nền tảng.' },
  { title: 'Phần 3 — Checklist cấp phép', points: 20, minutes: 40, task: 'Lập checklist trước khi cấp phép tư liệu cho đối tác: mục đích, phạm vi, thời hạn, lãnh thổ, phí, quyền của bên thứ ba trong tư liệu.' },
  { title: 'Phần 4 — Báo cáo đề xuất', points: 15, minutes: 25, task: 'Viết báo cáo 150–200 chữ đề xuất ưu tiên xử lý.' },
 ],
 instructions: ['Đề luyện cho vị trí có yêu cầu bằng Luật — tình huống giả định, chưa có đề cương chính thức.', 'Nêu văn bản pháp luật về sở hữu trí tuệ bạn sẽ đối chiếu; không ghi số điều khi chưa tra cứu.', 'Ưu tiên xử lý rủi ro của chính Đài trước khi xử lý bên ngoài nếu cần.'],
 criteria: criteria([['Phân tích quyền', 35, 'Phân biệt quyền của Đài với quyền của bên thứ ba (nhạc, nhân vật); nhận ra rủi ro dùng nhạc ngoài phạm vi giấy phép.'], ['Quy trình & văn bản', 30, 'Lưu chứng cứ có thời điểm; văn bản rõ chủ thể quyền, nội dung vi phạm, đường dẫn, yêu cầu.'], ['Checklist cấp phép', 20, 'Đủ mục đích, phạm vi, thời hạn, lãnh thổ, phí, quyền liên quan của bên thứ ba.'], ['Báo cáo', 15, 'Có thứ tự ưu tiên và lý do.']]),
 sample: 'Phần 1 — Tài liệu 1: Đài là chủ thể quyền đối với chương trình; kênh V khai thác thương mại không phép. Tài liệu 2: rủi ro nội bộ — dùng nhạc trên nền tảng số ngoài phạm vi giấy phép → gỡ/thay nhạc hoặc mở rộng giấy phép ngay. Tài liệu 3: tư liệu có thể chứa quyền của người được phỏng vấn, nhạc → cần rà soát trước khi cấp phép; “miễn phí đổi quảng bá” cần đánh giá giá trị và điều kiện.\nPhần 2 — Lưu ảnh chụp màn hình, đường dẫn, thời điểm; gửi thông báo vi phạm qua công cụ của nền tảng; thư đề nghị gỡ nêu chủ thể quyền, danh sách 15 đường dẫn, yêu cầu gỡ và đề nghị phản hồi.\nPhần 4 — Ưu tiên: (1) xử lý nhạc nền trước 31/12; (2) gỡ nội dung kênh V; (3) đàm phán đối tác sau khi rà soát tư liệu.',
 tips: ['Chứng cứ có thời điểm quan trọng hơn lời kể.', 'Kiểm tra “nhà mình” trước khi đi đòi quyền.'],
},
]

const SKILLS: WritingTask[] = [
 { id: 'S01', kind: 'skill', tracks: ['editor', 'reporter'], title: 'Tiêu đề và sapo từ fact sheet', format: '3 tiêu đề + 1 sapo', minutes: 20,
   scenario: 'Fact sheet giả định: Bệnh viện tỉnh Q đưa vào hoạt động phòng khám ngoài giờ từ 01/3, mở 17h–20h các ngày thường, tiếp nhận khám nội tổng quát và nhi. Giá khám theo bảng giá dịch vụ của bệnh viện. Tuần đầu tiếp nhận 410 lượt khám. Bệnh viện chưa áp dụng đặt lịch trực tuyến.',
   instructions: ['Viết 3 tiêu đề theo 3 cách: tin cứng, hướng lợi ích người đọc, cho thông báo đẩy (dưới 70 ký tự).', 'Viết 1 sapo 40–60 chữ.', 'Không thêm chi tiết ngoài fact sheet.'],
   criteria: criteria([['Chính xác', 40, 'Đúng giờ, chuyên khoa, 410 lượt khám tuần đầu.'], ['Đa dạng góc tiêu đề', 30, '3 tiêu đề khác nhau rõ về chức năng.'], ['Sapo', 30, 'Trả lời cái gì, ở đâu, khi nào; không giật gân.']]),
   sample: '1) “Bệnh viện tỉnh Q mở phòng khám ngoài giờ 17h–20h”. 2) “Khám nội, nhi sau giờ làm: những điều cần biết về phòng khám mới ở tỉnh Q”. 3) “Từ 1/3, BV tỉnh Q khám ngoài giờ 17h–20h”. Sapo: Từ 01/3, Bệnh viện tỉnh Q mở phòng khám ngoài giờ từ 17h đến 20h các ngày thường cho chuyên khoa nội tổng quát và nhi; tuần đầu tiếp nhận 410 lượt khám.',
   tips: ['Tiêu đề đẩy phải đọc hiểu được khi bị cắt.'] },
 { id: 'S02', kind: 'skill', tracks: ['editor'], title: 'Săn lỗi trong 10 câu', format: 'Bảng lỗi', minutes: 25,
   scenario: 'Mười câu giả định: (1) “Theo nguồn tin riêng, ông A chắc chắn đã nhận hối lộ.” (2) “Tỷ lệ thất nghiệp tăng 200%, từ 2% lên 4%.” (3) “Toàn bộ người dân đều phản đối dự án.” (4) “Nạn nhân N.V.H., 15 tuổi, học lớp 9A trường X, phố Y…” (5) “Ông B cho biết, ông sẽ ‘xử lý triệt để’ mặc dù chưa có kết luận.” (6) “Hôm qua (thứ Hai, 14/12)…” trong bài đăng ngày 16/12. (7) “Theo một nghiên cứu, cà phê chữa được ung thư.” (8) “Ảnh: Internet.” (9) “Dự án trị giá 2.000 tỷ USD của huyện.” (10) “Bộ trưởng Bộ Thông tin và Truyền thông…” trong bài về sự kiện năm 2026.',
   instructions: ['Với mỗi câu: chỉ ra loại lỗi (dữ kiện, logic, pháp lý, đạo đức, nguồn, thời gian).', 'Đề xuất cách sửa hoặc câu hỏi xác minh.', 'Chọn 3 lỗi nghiêm trọng nhất và giải thích vì sao.'],
   criteria: criteria([['Nhận diện đủ lỗi', 40, 'Ít nhất 8/10 lỗi đúng loại.'], ['Cách sửa', 35, 'Cụ thể, không thay lỗi này bằng lỗi khác.'], ['Ưu tiên', 25, 'Chọn lỗi có nguy cơ xâm phạm danh dự, lộ danh tính trẻ vị thành niên, cáo buộc chưa kết luận.']]),
   sample: '(1) Cáo buộc không có căn cứ → bỏ hoặc chỉ nêu thông tin đã được cơ quan có thẩm quyền công bố. (2) 2% → 4% là tăng 2 điểm phần trăm, tức tăng 100%, không phải 200%. (3) Khái quát hóa. (4) Lộ danh tính người chưa thành niên. (5) Đặt trích dẫn đúng ngữ cảnh. (6) 14/12 là ngày trước hôm qua so với ngày đăng — kiểm tra lại. (7) Phóng đại nghiên cứu. (8) Không ghi nguồn/bản quyền ảnh. (9) Con số phi lý — kiểm tra đơn vị. (10) Kiểm tra tên cơ quan sau sắp xếp bộ máy.',
   tips: ['Đọc mỗi câu với câu hỏi “ai có thể bị tổn hại nếu câu này sai?”'] },
 { id: 'S03', kind: 'skill', tracks: ['reporter'], title: 'Viết lead cho 3 tình huống', format: '3 lead', minutes: 20,
   scenario: 'Giả định: (A) Trường đại học công bố miễn học phí năm nhất cho 50 sinh viên ngành báo chí có hoàn cảnh khó khăn. (B) Mưa lớn làm ngập 3 tuyến phố trung tâm, giao thông ùn tắc 2 giờ, chưa có thiệt hại về người. (C) Một ứng dụng giao thông công cộng ra tính năng báo giờ xe buýt theo thời gian thực tại 8 tuyến.',
   instructions: ['Mỗi lead 30–45 chữ, trả lời câu hỏi quan trọng nhất của người đọc.', 'Ghi chú vì sao chọn chi tiết mở đầu.', 'Không dùng câu hỏi tu từ.'],
   criteria: criteria([['Chọn trọng tâm', 40, 'Chi tiết mở đầu đúng giá trị tin.'], ['Ngắn gọn, chính xác', 35, 'Đúng số liệu, không thừa.'], ['Giải thích lựa chọn', 25, 'Lập luận ngắn, hợp lý.']]),
   sample: '(A) “50 sinh viên năm nhất ngành báo chí có hoàn cảnh khó khăn sẽ được trường X miễn học phí…” (B) “Mưa lớn chiều qua khiến 3 tuyến phố trung tâm ngập, giao thông ùn tắc khoảng 2 giờ; chưa ghi nhận thiệt hại về người.” (C) “Hành khách 8 tuyến xe buýt nay có thể xem giờ xe đến theo thời gian thực trên ứng dụng Y.”',
   tips: ['Lead tốt thường bắt đầu bằng người bị ảnh hưởng hoặc thay đổi cụ thể.'] },
 { id: 'S04', kind: 'skill', tracks: ['radio'], title: 'Chuyển tin web thành lời dẫn phát thanh 45 giây', format: 'Lời dẫn phát thanh', minutes: 25,
   scenario: 'Tin web giả định (210 chữ): Sở Lao động tỉnh R cho biết quý III có 12.480 lao động được giới thiệu việc làm, tăng 8,3% so với cùng kỳ; 61% là lao động dưới 30 tuổi; sàn giao dịch việc làm trực tuyến có 1.950 tin tuyển dụng; ngành có nhu cầu cao nhất là logistics và chế biến thực phẩm.',
   instructions: ['Viết lời dẫn 45 giây (khoảng 110–125 âm tiết).', 'Làm tròn số cho dễ nghe nhưng không sai nghĩa.', 'Đánh dấu chỗ ngắt hơi bằng “/”.'],
   criteria: criteria([['Ngôn ngữ nói', 40, 'Câu ngắn, chủ – vị rõ, không viết tắt khó đọc.'], ['Số liệu dễ nghe', 35, '“Hơn 12.000”, “gần 2/3”… đúng nghĩa.'], ['Thời lượng', 25, 'Sát 45 giây.']]),
   sample: '“Quý III, / hơn mười hai nghìn lao động tỉnh R / đã được giới thiệu việc làm, / tăng hơn 8% so với cùng kỳ. / Khoảng sáu trên mười người / dưới 30 tuổi. / Logistics và chế biến thực phẩm / là hai ngành tuyển nhiều nhất…”',
   tips: ['Đọc to và bấm giờ.'] },
 { id: 'S05', kind: 'skill', tracks: ['editor', 'reporter'], title: 'Kiểm chứng số liệu và biểu đồ', format: 'Ghi chú kiểm chứng', minutes: 25,
   scenario: 'Giả định: Bài viết có biểu đồ cột “Số vụ tai nạn giảm mạnh” với trục tung bắt đầu từ 950; năm 2025: 1.020 vụ, năm 2026: 980 vụ. Bài viết ghi “giảm gần một nửa”. Nguồn ghi “Theo thống kê”.',
   instructions: ['Tính mức giảm thực tế (số tuyệt đối và %).', 'Chỉ ra lỗi trình bày biểu đồ và lỗi diễn đạt.', 'Đề xuất câu thay thế và yêu cầu về nguồn.'],
   criteria: criteria([['Tính toán đúng', 40, 'Giảm 40 vụ, khoảng 3,9%.'], ['Nhận diện lỗi trình bày', 35, 'Trục tung cắt làm phóng đại; “gần một nửa” sai.'], ['Đề xuất sửa', 25, 'Câu chính xác; ghi rõ cơ quan thống kê, phạm vi, thời gian.']]),
   sample: 'Giảm 40 vụ (1.020 → 980), khoảng 3,9%. Trục tung bắt đầu từ 950 khiến cột 2026 trông chỉ bằng một nửa. Câu sửa: “Số vụ tai nạn năm 2026 giảm khoảng 4% so với năm 2025 (từ 1.020 xuống 980 vụ), theo [cơ quan thống kê, phạm vi].”',
   tips: ['Luôn hỏi: so với cái gì, cùng phạm vi không, nguồn nào.'] },
 { id: 'S06', kind: 'skill', tracks: ['editor', 'reporter', 'radio'], title: 'Viết thông báo cải chính', format: 'Cải chính 60–90 chữ', minutes: 15,
   scenario: 'Giả định: Bài đăng ngày 10/12 ghi “Trường THPT M có 30% học sinh không đạt chuẩn đầu ra”. Thực tế, tài liệu của trường nói 30% học sinh “chưa đăng ký” khảo sát chuẩn đầu ra. Bài đã được chia sẻ nhiều.',
   instructions: ['Viết cải chính: nêu ngày đăng, nội dung sai, nội dung đúng, lời xin lỗi.', 'Không lặp lại thông tin sai một cách gây hiểu lầm thêm.', 'Đề xuất vị trí đăng cải chính.'],
   criteria: criteria([['Chính xác', 40, 'Phân biệt “chưa đăng ký khảo sát” với “không đạt chuẩn”.'], ['Đủ thành phần', 35, 'Ngày, nội dung, xin lỗi, đối tượng bị ảnh hưởng.'], ['Hiển thị', 25, 'Đầu/cuối bài gốc và kênh đã phân phối.']]),
   sample: '“Cải chính: Bài viết ngày 10/12 nêu 30% học sinh Trường THPT M không đạt chuẩn đầu ra là không chính xác. Theo tài liệu của trường, 30% học sinh chưa đăng ký khảo sát chuẩn đầu ra. Tòa soạn xin lỗi nhà trường, học sinh và bạn đọc.”',
   tips: ['Cải chính càng rõ ràng thì càng ít phải giải thích lại.'] },
 { id: 'S07', kind: 'skill', tracks: ['editor', 'reporter'], title: 'Thông báo đẩy và bài đăng mạng xã hội', format: 'Push + post', minutes: 15,
   scenario: 'Giả định: Tin “Từ 15/1, người dân có thể làm thủ tục cấp đổi giấy phép lái xe trực tuyến toàn trình tại 10 tỉnh thí điểm; lệ phí không đổi; vẫn có thể làm trực tiếp”.',
   instructions: ['Viết 1 thông báo đẩy dưới 90 ký tự.', 'Viết 1 bài đăng mạng xã hội 50–70 chữ có lời kêu gọi đọc bài.', 'Không dùng chữ in hoa toàn bộ, không giật tít.'],
   criteria: criteria([['Chính xác & đủ ý', 45, '10 tỉnh thí điểm, từ 15/1, lệ phí không đổi.'], ['Phù hợp kênh', 35, 'Độ dài, nhịp đọc đúng kênh.'], ['Trung tính', 20, 'Không phóng đại thành “toàn quốc”.']]),
   sample: 'Push: “Từ 15/1, cấp đổi GPLX trực tuyến toàn trình tại 10 tỉnh thí điểm”. Post: “Bạn sắp đổi giấy phép lái xe? Từ 15/1, 10 tỉnh thí điểm cho phép làm thủ tục trực tuyến toàn trình, lệ phí không đổi, vẫn có thể làm trực tiếp. Xem danh sách tỉnh và các bước trong bài.”',
   tips: ['Push không phải tiêu đề rút gọn — nó phải đứng một mình được.'] },
 { id: 'S08', kind: 'skill', tracks: ['reporter', 'radio'], title: 'Câu hỏi phỏng vấn người bị ảnh hưởng', format: 'Kế hoạch phỏng vấn', minutes: 25,
   scenario: 'Giả định: Bạn phỏng vấn một người mẹ có con bị thương nhẹ trong vụ va chạm giao thông trước cổng trường. Gia đình đồng ý nói chuyện nhưng chưa muốn lộ mặt con.',
   instructions: ['Viết 8 câu hỏi theo trình tự: làm quen – sự việc – nhu cầu – kiến nghị.', 'Nêu 4 nguyên tắc ứng xử trong buổi phỏng vấn.', 'Nêu cách sử dụng hình ảnh/âm thanh phù hợp với đề nghị của gia đình.'],
   criteria: criteria([['Câu hỏi', 40, 'Mở, không dẫn dắt, không gây tổn thương thêm.'], ['Nguyên tắc ứng xử', 35, 'Đồng ý, quyền dừng, không hứa điều không làm được, bảo vệ trẻ em.'], ['Xử lý hình ảnh', 25, 'Không lộ danh tính trẻ; kiểm tra lại với gia đình.']]),
   sample: 'Câu hỏi: “Chị có thể kể lại buổi sáng hôm đó theo cách chị thấy thoải mái?” … Nguyên tắc: giải thích mục đích, quyền từ chối câu hỏi, không hỏi chi tiết y tế không cần thiết, không quay trẻ.',
   tips: ['Thời gian cho im lặng cũng là một kỹ năng phỏng vấn.'] },
 { id: 'S09', kind: 'skill', tracks: ['editor', 'admin', 'radio'], title: 'Tóm tắt chính sách cho công chúng', format: 'Tóm tắt 150 chữ', minutes: 30,
   scenario: 'Giả định: Một quy định mới của tỉnh về hỗ trợ học phí học nghề: đối tượng là lao động 18–35 tuổi mất việc trong 12 tháng gần nhất; hỗ trợ tối đa 4,5 triệu đồng/khóa, tối đa 1 khóa/năm; nộp hồ sơ tại trung tâm dịch vụ việc làm hoặc trực tuyến; hiệu lực từ 01/02.',
   instructions: ['Viết tóm tắt 150 chữ, trả lời: ai, được gì, làm thế nào, từ khi nào.', 'Dùng từ ngữ phổ thông, giải thích thuật ngữ nếu cần.', 'Liệt kê 3 câu hỏi người đọc có thể còn thắc mắc.'],
   criteria: criteria([['Chính xác', 45, 'Đúng độ tuổi, mức hỗ trợ, giới hạn 1 khóa/năm, hiệu lực.'], ['Dễ hiểu', 35, 'Cấu trúc theo nhu cầu người đọc.'], ['Câu hỏi còn mở', 20, 'Hợp lý, cần nguồn trả lời.']]),
   sample: '“Từ 01/02, lao động 18–35 tuổi bị mất việc trong 12 tháng gần đây có thể được hỗ trợ học phí học nghề tối đa 4,5 triệu đồng mỗi khóa, mỗi năm một khóa…” Câu hỏi: hồ sơ gồm gì? thời gian xét duyệt? trường hợp đã học trước khi quy định có hiệu lực?',
   tips: ['Bắt đầu bằng người hưởng lợi, không bắt đầu bằng tên văn bản.'] },
 { id: 'S10', kind: 'skill', tracks: ['radio', 'editor'], title: 'Lập rundown bản tin 5 phút', format: 'Rundown', minutes: 30,
   scenario: 'Giả định: Có 6 tin: (1) giá xăng điều chỉnh từ 15h (40 giây); (2) mưa lớn miền Trung, 2 huyện chia cắt (1 phút 20); (3) khai mạc hội chợ sách (30 giây); (4) kết quả thi đấu bóng đá (35 giây); (5) chính sách mới về bảo hiểm xã hội tự nguyện (1 phút 10); (6) phỏng vấn ngắn chuyên gia khí tượng (45 giây).',
   instructions: ['Sắp thứ tự, tính tổng thời lượng, chỉ ra tin cắt được nếu quá giờ.', 'Ghi cue chuyển giữa các tin.', 'Giải thích tiêu chí sắp xếp.'],
   criteria: criteria([['Sắp xếp theo giá trị tin', 40, 'Tin an toàn, ảnh hưởng rộng lên trước.'], ['Thời lượng', 35, 'Cộng đúng 5 phút 0 giây hoặc đề xuất cắt hợp lý.'], ['Cue và giải thích', 25, 'Cue rõ; lập luận ngắn.']]),
   sample: 'Tổng 6 tin = 40+80+30+35+70+45 = 300 giây = 5:00. Thứ tự: (2) mưa lớn + (6) chuyên gia khí tượng → (1) giá xăng → (5) BHXH tự nguyện → (4) thể thao → (3) hội chợ sách (tin cắt được nếu phát sinh).',
   tips: ['Luôn có một tin “cắt được” ở cuối.'] },
]

const W06_SECTIONS = [
 { title: 'Phần 1 — Tin điện tử', points: 35, minutes: 55, task: 'Tin 220–300 chữ, tiêu đề và sapo.' },
 { title: 'Phần 2 — Quy trình nghiệp vụ', points: 30, minutes: 50, task: 'Xác minh, biên tập, duyệt; xử lý nếu đã đăng nhầm; quyền sử dụng ảnh.' },
 { title: 'Phần 3 — Bản tin phát thanh 90 giây', points: 25, minutes: 55, task: 'Kịch bản, nguồn tiếng động, câu hỏi phỏng vấn.' },
 { title: 'Rà soát', points: 10, minutes: 20, task: 'Căn cứ pháp luật, nguồn, số liệu, chính tả.' },
]

export const WRITING: WritingTask[] = [
 ...WRITING_V1.map((t) => ({ ...t, ...V1_META[t.id], ...(t.id === 'W06' ? { sections: W06_SECTIONS } : {}) })),
 ...COMPOSITE,
 ...SKILLS,
]
export const writingById = (id: string | undefined) => WRITING.find((t) => t.id === id)
export const forTrack = (track: Round2Track) => WRITING.filter((t) => !t.tracks || t.tracks.includes(track))

export type InterviewQuestion = { id: string; prompt: string; hint: string; category: 'motivation' | 'situation' | 'profession' | 'ethics' | 'growth' | 'teamwork'; tracks: Round2Track[]; followUps: string[]; lookFor: string[] }

const ALL: Round2Track[] = ['editor', 'reporter', 'radio', 'admin', 'copyright']
const V1_INTERVIEW: InterviewQuestion[] = INTERVIEW_V1.map((x, i) => ({
 id: `I0${i + 1}`, ...x,
 category: (['motivation', 'situation', 'teamwork', 'situation', 'profession', 'growth'] as const)[i]!,
 tracks: i === 4 ? ['editor', 'reporter', 'radio'] : ALL,
 followUps: [['Bạn đã chuẩn bị gì cho vị trí này trong 6 tháng qua?'], ['Nếu không liên lạc được BTV phụ trách thì sao?'], ['Nếu được làm lại, bạn sẽ thay đổi điều gì?'], ['Khi nào bạn quyết định hoãn đăng?'], ['Cho một ví dụ cụ thể về cách kể khác nhau theo nền tảng.'], ['Bạn kiểm soát rủi ro bản quyền khi dùng AI thế nào?']][i]!,
 lookFor: [['Động lực gắn với phục vụ công chúng', 'Hiểu đúng vị trí dự tuyển'], ['Trình tự xử lý rõ', 'Minh bạch, không che giấu'], ['Hành động của chính mình', 'Kết quả cụ thể'], ['Ưu tiên xác minh', 'Nêu rõ giới hạn thông tin'], ['Hiểu chức năng cơ quan', 'Tư duy đa nền tảng'], ['Hiểu giới hạn công nghệ', 'Trách nhiệm con người']][i]!,
}))

const V2_INTERVIEW: InterviewQuestion[] = [
 { id: 'I07', category: 'motivation', tracks: ALL, prompt: 'Hãy giới thiệu bản thân trong 2 phút, tập trung vào những gì liên quan đến vị trí dự tuyển.', hint: 'Chọn 2–3 kinh nghiệm thật gắn với mô tả vị trí; kết bằng điều bạn sẽ đóng góp trong năm đầu.', followUps: ['Điểm yếu nào bạn đang khắc phục?'], lookFor: ['Có cấu trúc', 'Liên hệ đúng vị trí', 'Không kể lại toàn bộ lý lịch'] },
 { id: 'I08', category: 'situation', tracks: ['editor', 'reporter'], prompt: 'Một nguồn tin quen yêu cầu bạn “gỡ nhẹ” một chi tiết bất lợi về họ trong bài sắp đăng. Bạn xử lý thế nào?', hint: 'Phân biệt yêu cầu chính đáng (sai dữ kiện) với áp lực; báo cáo biên tập; giữ quy trình.', followUps: ['Nếu nguồn đó là người cung cấp nhiều tin độc quyền cho bạn?'], lookFor: ['Độc lập biên tập', 'Minh bạch với cấp trên', 'Không hứa hẹn riêng'] },
 { id: 'I09', category: 'situation', tracks: ['reporter', 'radio'], prompt: 'Bạn đang tác nghiệp tại hiện trường một vụ việc thì bị một nhóm người ngăn cản quay phim. Bạn làm gì?', hint: 'An toàn trước; xuất trình thẻ, giải thích; ghi nhận; báo cáo tòa soạn; không đối đầu.', followUps: ['Nếu bạn đã quay được hình ảnh có thể gây tranh cãi?'], lookFor: ['Ưu tiên an toàn', 'Bình tĩnh, đúng mực', 'Báo cáo kịp thời'] },
 { id: 'I10', category: 'profession', tracks: ['editor'], prompt: 'Theo bạn, một biên tập viên tốt cần “nói không” với những gì?', hint: 'Tiêu đề giật, số liệu không nguồn, ảnh vi phạm quyền riêng tư, phát ngôn bị cắt ngữ cảnh…', followUps: ['Bạn từng phải từ chối ai chưa? Kết quả ra sao?'], lookFor: ['Chuẩn mực nghề nghiệp', 'Ví dụ cụ thể'] },
 { id: 'I11', category: 'profession', tracks: ['radio'], prompt: 'Viết cho phát thanh khác viết cho báo điện tử ở những điểm nào?', hint: 'Viết cho tai: câu ngắn, lặp ý chính, số liệu làm tròn, âm thanh hiện trường kể chuyện, không có “xem bảng dưới”.', followUps: ['Bạn xử lý một con số phức tạp trên sóng thế nào?'], lookFor: ['Hiểu đặc trưng phát thanh', 'Ví dụ thực hành'] },
 { id: 'I12', category: 'profession', tracks: ['editor', 'reporter', 'radio'], prompt: 'Bạn theo dõi hiệu quả một bài viết bằng những chỉ số nào, và chỉ số nào dễ gây hiểu lầm?', hint: 'Thời gian đọc, tỷ lệ đọc hết, phản hồi, chia sẻ; lượt xem dễ bị kéo bởi tiêu đề giật.', followUps: ['Nếu bài chất lượng nhưng ít lượt xem?'], lookFor: ['Hiểu dữ liệu', 'Không chạy theo lượt xem'] },
 { id: 'I13', category: 'ethics', tracks: ALL, prompt: 'Bạn được mời một chuyến đi do doanh nghiệp chi trả để viết bài về sản phẩm của họ. Bạn làm gì?', hint: 'Báo cáo, tuân thủ quy chế tòa soạn về quà tặng và xung đột lợi ích; nếu được duyệt, công khai với người đọc.', followUps: ['Nếu lãnh đạo yêu cầu bạn đi?'], lookFor: ['Nhận diện xung đột lợi ích', 'Minh bạch'] },
 { id: 'I14', category: 'ethics', tracks: ['editor', 'reporter', 'radio'], prompt: 'Một bức ảnh hiện trường rất mạnh nhưng có thể làm nhận diện được nạn nhân. Bạn quyết định thế nào?', hint: 'Cân nhắc lợi ích công chúng và tổn hại; che/không dùng; hỏi ý kiến gia đình khi có thể.', followUps: ['Nếu báo khác đã đăng ảnh đó?'], lookFor: ['Tôn trọng con người', 'Lập luận cân bằng'] },
 { id: 'I15', category: 'growth', tracks: ALL, prompt: 'Kể một lần bạn mắc lỗi trong công việc và bạn đã học được gì.', hint: 'Chọn lỗi thật, mức vừa phải; tập trung vào hành động sửa và thay đổi quy trình.', followUps: ['Điều đó thay đổi cách làm hằng ngày của bạn ra sao?'], lookFor: ['Trung thực', 'Rút kinh nghiệm cụ thể'] },
 { id: 'I16', category: 'growth', tracks: ALL, prompt: 'Trong 3 năm tới bạn muốn phát triển kỹ năng nào để đáp ứng vị trí này?', hint: 'Gắn với khung năng lực vị trí: dữ liệu, đa nền tảng, ngoại ngữ, pháp luật chuyên ngành…', followUps: ['Bạn sẽ tự học bằng cách nào?'], lookFor: ['Kế hoạch thực tế', 'Liên quan vị trí'] },
 { id: 'I17', category: 'teamwork', tracks: ALL, prompt: 'Đồng nghiệp liên tục nộp bài trễ hạn khiến bạn phải làm thêm. Bạn xử lý thế nào?', hint: 'Trao đổi trực tiếp, tìm nguyên nhân, đề xuất giải pháp; nếu không hiệu quả, báo cáo theo quy trình.', followUps: ['Nếu người đó là cấp trên của bạn?'], lookFor: ['Giao tiếp xây dựng', 'Không đổ lỗi'] },
 { id: 'I18', category: 'teamwork', tracks: ['radio', 'editor'], prompt: 'Chương trình trực tiếp còn 2 phút thì khách mời báo không thể kết nối. Bạn làm gì?', hint: 'Phương án dự phòng: phát nội dung thu sẵn, dẫn chuyển, thông tin ngắn với thính giả; phối hợp đạo diễn – kỹ thuật.', followUps: ['Bạn chuẩn bị phương án dự phòng từ trước như thế nào?'], lookFor: ['Bình tĩnh', 'Có phương án B', 'Phối hợp ê-kíp'] },
 { id: 'I19', category: 'profession', tracks: ['admin'], prompt: 'Khi rà soát một hợp đồng tài trợ nội dung, bạn ưu tiên kiểm tra những điều khoản nào?', hint: 'Quyền quyết định nội dung, ghi nhãn quảng cáo/tài trợ, nghĩa vụ thanh toán, phạt vi phạm, chấm dứt, bảo mật.', followUps: ['Nếu đối tác không chấp nhận ghi nhãn tài trợ?'], lookFor: ['Hiểu ranh giới nội dung – quảng cáo', 'Quản trị rủi ro'] },
 { id: 'I20', category: 'situation', tracks: ['admin'], prompt: 'Bạn nhận cùng lúc 3 việc gấp từ 3 lãnh đạo khác nhau. Bạn sắp xếp thế nào?', hint: 'Làm rõ hạn và mức độ ưu tiên, báo cáo xung đột lịch với người phân công, ghi nhận bằng văn bản.', followUps: ['Nếu không ai chấp nhận lùi hạn?'], lookFor: ['Quản lý ưu tiên', 'Giao tiếp minh bạch'] },
 { id: 'I21', category: 'profession', tracks: ['copyright'], prompt: 'Một chương trình của đơn vị bị đăng lại trên nền tảng số để kiếm tiền. Các bước xử lý đầu tiên của bạn?', hint: 'Lưu chứng cứ có thời điểm, xác định chủ thể quyền, dùng cơ chế báo cáo của nền tảng, báo cáo lãnh đạo, cân nhắc bước pháp lý.', followUps: ['Nếu chương trình có nhạc của bên thứ ba?'], lookFor: ['Quy trình rõ', 'Phân biệt quyền của mình và bên thứ ba'] },
 { id: 'I22', category: 'situation', tracks: ['copyright', 'admin'], prompt: 'Bạn phát hiện chính đơn vị mình đang dùng một tư liệu quá phạm vi giấy phép. Bạn làm gì?', hint: 'Báo cáo ngay, tạm dừng sử dụng, liên hệ chủ thể quyền để mở rộng giấy phép hoặc thay thế, rà soát quy trình.', followUps: ['Nếu tư liệu đó đang là nội dung chủ lực?'], lookFor: ['Trung thực', 'Bảo vệ uy tín đơn vị'] },
 { id: 'I23', category: 'profession', tracks: ['editor', 'reporter', 'radio'], prompt: 'Bạn hiểu thế nào về vai trò của cơ quan báo chí công trong việc chống thông tin sai lệch?', hint: 'Xác minh, giải thích, cung cấp thông tin chính thống kịp thời, minh bạch khi sửa sai; không lặp lại tin giả gây lan truyền thêm.', followUps: ['Cho ví dụ về cách viết một bài “kiểm chứng tin đồn”.'], lookFor: ['Hiểu trách nhiệm xã hội', 'Kỹ năng thực hành'] },
 { id: 'I24', category: 'motivation', tracks: ALL, prompt: 'Vì sao bạn chọn khu vực công thay vì một công ty truyền thông tư nhân?', hint: 'Nói về giá trị phục vụ công chúng, môi trường chuyên môn, cơ hội phát triển — trung thực, không hạ thấp khu vực khác.', followUps: ['Điều gì có thể khiến bạn rời vị trí này?'], lookFor: ['Động lực bền vững', 'Tôn trọng'] },
]

export const INTERVIEW: InterviewQuestion[] = [...V1_INTERVIEW, ...V2_INTERVIEW]

/** Rubric phỏng vấn 100 điểm do SanSan đề xuất, dựa trên nhóm năng lực trong thông báo (tư duy, giao tiếp, phán đoán tình huống, học hỏi, diễn đạt, thái độ). */
export const INTERVIEW_RUBRIC = criteria([
 ['Tư duy và phán đoán tình huống', 25, 'Xác định đúng vấn đề, có trình tự xử lý, cân nhắc rủi ro.'],
 ['Hiểu biết nghề và vị trí', 25, 'Kiến thức chuyên môn, pháp luật, đạo đức nghề nghiệp gắn với vị trí.'],
 ['Giao tiếp và diễn đạt', 20, 'Mạch lạc, đúng trọng tâm, ví dụ cụ thể, đúng thời lượng.'],
 ['Thái độ, trách nhiệm, tính cách', 20, 'Trung thực, cầu thị, tôn trọng, tinh thần phục vụ.'],
 ['Học hỏi và phát triển', 10, 'Tự nhận thức, kế hoạch phát triển thực tế.'],
])
