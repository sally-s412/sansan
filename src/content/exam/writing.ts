import type { Round2Track } from './profiles'
export type WritingSection = { title:string; points:number; minutes:number; task:string }
export type WritingTask = {
 id:string; title:string; format:string; minutes:number; scenario:string; instructions:string[]; criteria:{label:string; points:number; guidance:string}[]; sample:string; tips:string[]
 /** skill: bài kỹ năng ngắn; composite: đề mô phỏng bài thi viết 180 phút */
 kind?:'skill'|'composite'; tracks?:Round2Track[]; materials?:{title:string; body:string}[]; sections?:WritingSection[]
}
const criteria = (items: [string,number,string][]) => items.map(([label,points,guidance])=>({label,points,guidance}))
const WRITING_V1: WritingTask[] = [
{
 id:'W01',title:'Viết tin nhanh cho báo điện tử',format:'Tin 180–250 chữ',minutes:35,
 scenario:'Tình huống giả định: Sáng 15/12, Sở Giao thông đô thị thành phố A thử nghiệm tuyến xe buýt điện E01 nối nhà ga trung tâm với khu đại học. Theo thông cáo, tuyến dài 12 km, 14 điểm dừng, hoạt động 6h–21h, tần suất 15 phút/chuyến giờ cao điểm. Giai đoạn thử nghiệm kéo dài 30 ngày, miễn phí tuần đầu. Một hành khách cho biết muốn có thêm hướng dẫn tại điểm dừng. Sở chưa công bố chi phí vận hành.',
 instructions:['Viết tiêu đề trung tính, sapo có thông tin quan trọng nhất, rồi thân bài theo tháp ngược.','Nêu nguồn của số liệu; không thêm tên người, chi phí hoặc dự đoán chưa được xác nhận.','Cuối bài nêu thông tin còn thiếu cần xác minh.'],
 criteria:criteria([['Dữ kiện chính xác và đủ',35,'Đúng 12 km, 14 điểm dừng, 30 ngày, chính sách miễn phí; không bịa.'],['Cấu trúc tin',25,'Tiêu đề, sapo, chi tiết ưu tiên theo giá trị tin.'],['Nguồn và ngôn ngữ',25,'Gắn nguồn thông cáo, tránh giật tít, tách ý kiến khỏi dữ kiện.'],['Biên tập',15,'Ngắn, rõ, thống nhất thời gian và đơn vị.']]),
 sample:'Thành phố A thử nghiệm tuyến buýt điện nối nhà ga và khu đại học\n\nTừ ngày 15/12, thành phố A thử nghiệm tuyến buýt điện E01 dài 12 km, kết nối nhà ga trung tâm với khu đại học, miễn phí vé trong tuần đầu.\n\nTheo thông cáo của Sở Giao thông đô thị, tuyến có 14 điểm dừng, phục vụ từ 6h đến 21h; vào giờ cao điểm, xe chạy với tần suất 15 phút/chuyến. Thời gian thử nghiệm kéo dài 30 ngày.\n\nMột hành khách mong muốn có thêm hướng dẫn tại các điểm dừng. Sở chưa công bố chi phí vận hành tuyến.\n\nCần xác minh thêm: giá vé sau tuần đầu, danh sách đầy đủ điểm dừng, cách đánh giá kết quả thử nghiệm.',
 tips:['Sapo trả lời chuyện gì, ở đâu, khi nào; không nhồi tất cả chi tiết.','Đọc lại con số và nguồn trước khi nộp.']
},
{
 id:'W02',title:'Biên tập bản thảo có số liệu sai',format:'Bài biên tập và ghi chú',minutes:45,
 scenario:'Bản thảo giả định: “Tất cả trường học thành phố A sẽ dùng AI vào tháng tới. Sở giáo dục tuyên bố 500 trường đã tham gia dự án, giúp tiết kiệm 80% thời gian giảng dạy. Các giáo viên vô cùng phấn khích.” Dữ kiện kiểm chứng: thông báo của Sở ngày 12/12 chỉ nói thí điểm ở 5 trường, dự kiến tháng 1 năm sau, 80 giáo viên đăng ký tập huấn. Chưa có đánh giá hiệu quả; hai giáo viên được hỏi có ý kiến trái chiều.',
 instructions:['Viết lại tiêu đề, sapo và đoạn thân bài 120–180 chữ.','Liệt kê tối thiểu 4 lỗi và cách xử lý.','Viết 3 câu hỏi gửi Sở để làm rõ kế hoạch.'],
 criteria:criteria([['Sửa chính xác dữ kiện',35,'5 trường; 80 giáo viên; dự kiến, không khẳng định toàn thành phố.'],['Nhận diện lỗi',25,'Phạm vi, số liệu, suy diễn hiệu quả, tổng quát hóa ý kiến.'],['Biên tập mạch lạc',25,'Tiêu đề không phóng đại, ghi nguồn rõ ràng.'],['Câu hỏi xác minh',15,'Hỏi tiêu chí, thời hạn, bảo vệ dữ liệu hoặc cách đo hiệu quả.']]),
 sample:'Thành phố A dự kiến thí điểm ứng dụng AI tại 5 trường\n\nTheo thông báo ngày 12/12 của Sở Giáo dục, chương trình thí điểm ứng dụng AI dự kiến bắt đầu vào tháng 1 năm sau tại 5 trường. Có 80 giáo viên đăng ký tập huấn. Sở chưa công bố kết quả đánh giá hiệu quả giảng dạy. Hai giáo viên được hỏi đưa ra ý kiến khác nhau về việc ứng dụng công nghệ.\n\nLỗi: biến thí điểm thành triển khai đại trà; 500 thay vì 5; nhầm số giáo viên với phần trăm hiệu quả; suy diễn cảm xúc. Câu hỏi: Tiêu chí chọn 5 trường? Đo hiệu quả bằng chỉ số nào? Quy trình bảo vệ dữ liệu học sinh ra sao?',
 tips:['Đánh dấu khác biệt giữa dự kiến, đã thực hiện và kết quả đo lường.','Không biến hai ý kiến thành đại diện của toàn bộ giáo viên.']
},
{
 id:'W03',title:'Xử lý thông tin sai sau xuất bản',format:'Phân tích tình huống',minutes:45,
 scenario:'Tình huống giả định: Báo đăng bài nói Công ty X bị xử phạt 200 triệu đồng. Sau 40 phút, cơ quan có thẩm quyền xác nhận văn bản được dẫn là dự thảo, chưa có quyết định xử phạt. Bài đã được một trang tổng hợp có thỏa thuận sử dụng tin đăng lại. Doanh nghiệp gửi yêu cầu cải chính.',
 instructions:['Lập quy trình xử lý ngay và phân công trách nhiệm.','Viết mẫu thông báo cải chính ngắn, không khẳng định thông tin chưa xác minh.','Nêu căn cứ Luật Báo chí 126/2025/QH15 Điều 27, 31, 34, 36 và biện pháp ngăn lặp lại.'],
 criteria:criteria([['Căn cứ pháp luật',30,'Phân biệt cải chính, thông báo và phản hồi theo các điều liên quan.'],['Quy trình và trách nhiệm',30,'Báo lãnh đạo, giữ hồ sơ, xác minh, sửa sai công khai, báo đơn vị sử dụng tin.'],['Nội dung cải chính',25,'Rõ lỗi và tình trạng đã xác nhận, có xin lỗi, không gán tội.'],['Phòng ngừa',15,'Kiểm tra trạng thái văn bản, rà soát hai lớp và nhật ký nguồn.']]),
 sample:'Bước 1: Dừng phân phối và báo người phụ trách, lưu bản gốc cùng lịch sử xuất bản. Bước 2: Đối chiếu văn bản, xác nhận với cơ quan có thẩm quyền và thông tin cho doanh nghiệp. Bước 3: Trình duyệt nội dung cải chính, xin lỗi và thông báo bên có thỏa thuận đăng lại để gỡ thông tin sai. Bước 4: Ghi nhận nguyên nhân và bổ sung kiểm soát phân biệt dự thảo với quyết định.\n\nMẫu: “Trong bài đăng trước đó, chúng tôi thông tin Công ty X đã bị xử phạt 200 triệu đồng. Sau khi kiểm tra với cơ quan có thẩm quyền, tài liệu được dẫn mới là dự thảo, chưa phải quyết định xử phạt. Chúng tôi cải chính nội dung trên và xin lỗi Công ty X cùng bạn đọc.”\n\nCăn cứ chính: Điều 34 Luật Báo chí; kết hợp Điều 27, 31, 36 để xác định nghĩa vụ và xử lý nguồn/phản hồi.',
 tips:['Chỉ ghi thông tin mới đã xác minh.','Cải chính minh bạch khác với lặng lẽ xóa bài.']
},
{
 id:'W04',title:'Viết đề cương phóng sự phát thanh',format:'Đề cương và lời dẫn',minutes:50,
 scenario:'Giả định: một thư viện huyện bắt đầu dịch vụ mượn sách qua ứng dụng và vẫn giữ quầy trực tiếp. Sau hai tháng, thư viện báo cáo 320 lượt đăng ký; chưa có số liệu về tổng lượt mượn hay mức hài lòng. Một người cao tuổi cần hỗ trợ đăng ký; nhân viên thư viện có tổ chức hướng dẫn mỗi chiều thứ Ba.',
 instructions:['Đề xuất góc khai thác phục vụ thính giả, mục tiêu và bố cục 3 phút.','Viết lời mở đầu 60–100 chữ, gợi ý âm thanh hiện trường và ba câu hỏi phỏng vấn.','Đề xuất dữ liệu cần xác minh, tránh biến 320 đăng ký thành 320 người mượn sách.'],
 criteria:criteria([['Góc tiếp cận',25,'Lợi ích và rào cản với nhóm độc giả khác nhau.'],['Cấu trúc phát thanh',30,'Mở, tiếng động, nhân vật, giải thích, kết với thời lượng phù hợp.'],['Xác minh',30,'Đúng số liệu và đề xuất nguồn độc lập.'],['Ngôn ngữ nghe',15,'Câu ngắn, viết cho tai nghe, không đọc bảng số liệu dài.']]),
 sample:'Góc: Mượn sách thuận tiện hơn nhưng làm sao không bỏ lại người chưa quen công nghệ?\n0:00–0:25 mở bằng âm thanh quầy thư viện, đặt vấn đề. 0:25–1:15 nhân viên hướng dẫn và người cao tuổi chia sẻ. 1:15–2:20 giải thích cách đăng ký, nêu 320 lượt đăng ký từ báo cáo, hỏi thêm số lượt mượn. 2:20–3:00 thông tin buổi hướng dẫn thứ Ba và kết.\n\nLời mở: “Tiếng lật sách vẫn quen thuộc ở thư viện huyện, nhưng thủ tục mượn sách nay có thêm một cách mới: đăng ký qua ứng dụng. Với người chưa sử dụng thành thạo điện thoại, quầy hướng dẫn trực tiếp vẫn là lựa chọn quan trọng. Dịch vụ mới có thực sự giúp người dân tiếp cận sách dễ dàng hơn?”\n\nHỏi: số người sử dụng thường xuyên? Người không dùng điện thoại được hỗ trợ thế nào? Chỉ số nào dùng để đánh giá dịch vụ?',
 tips:['Đừng dùng âm thanh giả như thể ghi thật.','Dự kiến phỏng vấn, không bịa phát ngôn.']
},
{
 id:'W05',title:'Lập kế hoạch sản xuất tin đa nền tảng',format:'Kế hoạch nghiệp vụ',minutes:60,
 scenario:'Giả định: Tòa soạn cần đưa tin hội nghị về kỹ năng số vào 8h sáng mai. Ê-kíp gồm phóng viên, quay phim, biên tập viên và kỹ thuật viên. Đầu ra gồm tin điện tử 300 chữ, video dọc 60 giây và bản phát thanh 90 giây. Ban tổ chức dự kiến công bố dữ liệu khảo sát lúc 9h30. Chưa có giấy phép sử dụng nhạc hay hình ảnh bên thứ ba.',
 instructions:['Lập timeline từ chuẩn bị đến xuất bản, chỉ rõ người phụ trách và người duyệt.','Mô tả đầu vào/đầu ra từng định dạng và cách dùng chung dữ kiện đã kiểm chứng.','Nêu ít nhất 4 rủi ro và phương án xử lý.'],
 criteria:criteria([['Kế hoạch và phụ thuộc',30,'Có mốc 9h30, phân biệt nội dung trước/sau công bố.'],['Phân vai và duyệt',25,'Trách nhiệm và kiểm soát xuất bản rõ.'],['Phù hợp nền tảng',25,'Ba định dạng có cấu trúc khác nhau, thống nhất dữ kiện.'],['Quản trị rủi ro',20,'Bản quyền, dữ liệu chưa công bố, lỗi kỹ thuật, sai sót.']]),
 sample:'Hôm nay: phóng viên nghiên cứu tài liệu và soạn câu hỏi; BTV chốt góc, checklist nguồn; quay phim/KT thử thiết bị và phương án ghi dự phòng. 8h ngày mai: tác nghiệp hội nghị, cập nhật thông tin đã xác nhận; không đưa số khảo sát chưa công bố. 9h30: lấy văn bản khảo sát, kiểm tra đơn vị và mẫu, hỏi đầu mối phát ngôn. Sau xác minh: phóng viên nộp tin; quay phim chọn hình có quyền dùng; BTV biên tập từng định dạng và đối chiếu bảng dữ kiện; người có thẩm quyền duyệt; KT xuất bản.\n\nTin 300 chữ: tháp ngược. Video 60 giây: hình cốt lõi, phụ đề, nguồn. Phát thanh 90 giây: lời ngắn, âm thanh thật. Rủi ro: chậm số liệu → cập nhật sau; mất tín hiệu → bản ghi offline; bản quyền → dùng tài nguyên được phép; sai chi tiết → đối chiếu hai lớp và quy trình cải chính.',
 tips:['Không hy sinh khâu xác minh để chạy theo deadline.','Một bộ dữ kiện chuẩn, nhiều cách kể phù hợp nền tảng.']
},
{
 id:'W06',title:'Thi thử nghiệp vụ tổng hợp — BTV/PV',format:'Bài viết 180 phút',minutes:180,
 scenario:'Tình huống giả định: Trung tâm dịch vụ công thành phố B công bố thử nghiệm hệ thống đặt lịch trực tuyến tại 3 điểm tiếp nhận từ 10/12. Thông cáo xác nhận 1.250 lượt đặt lịch trong tuần đầu, không phải hồ sơ đã giải quyết. Trung tâm vẫn tiếp nhận trực tiếp. Một bài đăng mạng xã hội cho rằng “tất cả hồ sơ phải nộp online” nhưng chưa được kiểm chứng. Người phụ trách muốn phát tin nhanh trên báo điện tử và radio. Một tổ chức đề nghị dùng ảnh của họ nhưng chưa có thỏa thuận quyền sử dụng.',
 instructions:['Phần 1 (35 điểm, 55 phút): viết tin điện tử 220–300 chữ, tiêu đề và sapo.','Phần 2 (30 điểm, 50 phút): trình bày quy trình xác minh, biên tập, duyệt và xử lý nếu đã đăng nhầm thông tin.','Phần 3 (25 điểm, 55 phút): lập kịch bản bản tin phát thanh 90 giây, nguồn tiếng động, câu hỏi phỏng vấn.','Dành 20 phút cuối rà soát căn cứ pháp luật, nguồn, số liệu, chính tả (10 điểm).'],
 criteria:criteria([['Tin điện tử',35,'Đúng 3 điểm, 1.250 lượt đặt, vẫn tiếp nhận trực tiếp; tháp ngược; nêu nguồn.'],['Quy trình nghiệp vụ',30,'Xác minh thông cáo, kiểm tra phát ngôn/dữ kiện, duyệt, cải chính Điều 34, quyền sử dụng ảnh.'],['Bản tin phát thanh',25,'Lời nghe tự nhiên, có cấu trúc 90 giây, câu hỏi và nguồn âm thanh dự kiến.'],['Rà soát',10,'Không bịa dữ liệu/phát ngôn, phân biệt tin đồn, chính tả và pháp luật.']]),
 sample:'Phần 1: Thành phố B thử nghiệm đặt lịch trực tuyến tại 3 điểm dịch vụ công. Từ 10/12, người dân có thêm lựa chọn đặt lịch trực tuyến, trong khi tiếp nhận trực tiếp vẫn được duy trì. Theo thông cáo Trung tâm, tuần đầu ghi nhận 1.250 lượt đặt lịch; đây chưa phải số hồ sơ đã giải quyết. Cần hỏi thêm tỷ lệ sử dụng thực tế, mức hài lòng và kế hoạch mở rộng.\n\nPhần 2: Lưu tài liệu nguồn, đối chiếu số và đơn vị đo, xác nhận tình trạng tiếp nhận trực tiếp với đầu mối, không dùng ảnh chưa rõ quyền. BTV rà soát và người có thẩm quyền duyệt. Nếu sai: dừng phân phối, xác minh, cải chính/xin lỗi và thông báo các bên liên quan theo Điều 34. Quyền sử dụng ảnh tuân thủ Điều 39.\n\nPhần 3: 0–15s nêu điểm mới; 15–40s giải thích cách đặt lịch; 40–65s ý kiến người dân và nhân viên (phỏng vấn thật, xin đồng ý); 65–90s nhấn mạnh vẫn có quầy trực tiếp và thông tin cần xác nhận. Câu hỏi: 1.250 lượt tính ra sao? Người không có thiết bị làm gì? Kết quả sẽ được đánh giá bằng chỉ số nào?\n\nĐây là dàn ý mẫu, không phải bài đạt tuyệt đối hoặc đáp án Hội đồng.',
 tips:['Tập viết đủ thời lượng bằng đồng hồ, không xem gợi ý trước khi nộp.','Ưu tiên nội dung đúng và có nguồn hơn văn phong cầu kỳ.']
},
{
 id:'W07',title:'Phỏng vấn và xử lý thông tin mâu thuẫn',format:'Kế hoạch phỏng vấn',minutes:35,
 scenario:'Giả định: Một trường công bố 90% học viên hài lòng với khóa học mới, dựa trên 45/50 người trả lời khảo sát. Một nhóm học viên không tham gia khảo sát phản ánh khó truy cập khóa học. Đơn vị nói 300 người đã đăng ký. Chưa có kết quả về tỷ lệ hoàn thành khóa học.',
 instructions:['Đề xuất 6 câu hỏi cho ba nhóm: đại diện trường, học viên, chuyên gia/người phụ trách khảo sát.','Nêu 3 dữ liệu cần lấy để kiểm chứng tính đại diện.','Viết một sapo cân bằng, không suy diễn 90% của toàn bộ 300 người.'],
 criteria:criteria([['Câu hỏi đúng đối tượng',30,'Mở, cụ thể, không dẫn dắt.'],['Xác minh số liệu',35,'Mẫu, tỷ lệ phản hồi, cách chọn mẫu và tỷ lệ hoàn thành.'],['Sapo cân bằng',25,'45/50 người trả lời; 300 đăng ký; nêu giới hạn.'],['Đạo đức phỏng vấn',10,'Thông báo mục đích; tôn trọng đồng ý, chính xác khi trích dẫn.']]),
 sample:'Hỏi trường: Phương pháp chọn 50 người trả lời? Đã có số liệu hoàn thành khóa học chưa? Hỏi học viên: Những bước nào gặp khó khi truy cập? Bạn đã nhận hỗ trợ thế nào? Hỏi người phụ trách khảo sát: Mẫu có đại diện 300 người đăng ký không? Có định thu thập phản hồi từ nhóm không trả lời không?\n\nSapo: Theo công bố của trường, 45 trong số 50 người trả lời khảo sát hài lòng với khóa học mới; tổng số đăng ký là 300. Một số học viên ngoài nhóm khảo sát phản ánh khó khăn về truy cập. Cần xác minh thêm phạm vi và phương pháp khảo sát để đánh giá kết quả.',
 tips:['Đừng biến tỷ lệ phản hồi thành tỷ lệ toàn bộ người học.','Tuân thủ Điều 33 Luật Báo chí về phỏng vấn.']
},
]
export const INTERVIEW_V1 = [
 { prompt:'Vì sao bạn muốn trở thành biên tập viên tại VTC News/VOV?', hint:'Nêu động lực nghề nghiệp, vai trò phục vụ công chúng, kinh nghiệm thật và điểm cần học; không chỉ nói muốn ổn định.' },
 { prompt:'Bạn phát hiện một con số sai trong bài đã xuất bản. Bạn làm gì trong 15 phút đầu?', hint:'Báo BTV phụ trách, dừng lan truyền, xác minh, quy trình cải chính và lưu hồ sơ; không tự ý giấu lỗi.' },
 { prompt:'Kể một lần bạn điều phối một dự án nhiều phòng ban và xử lý bất đồng.', hint:'STAR: bối cảnh, nhiệm vụ, hành động của chính bạn, kết quả đo được; liên hệ phối hợp PV–BTV–kỹ thuật.' },
 { prompt:'Bạn làm thế nào khi có hai nguồn tin mâu thuẫn trước giờ lên bài?', hint:'Xác định tài liệu gốc, hỏi nguồn có thẩm quyền, nói rõ giới hạn, hoãn chi tiết chưa kiểm chứng; không suy diễn.' },
 { prompt:'VOV và báo điện tử phục vụ công chúng như thế nào trong môi trường đa nền tảng?', hint:'Nêu đúng chức năng VOV hiện hành, nội dung cốt lõi thống nhất, cách kể theo nền tảng, khả năng tiếp cận và trách nhiệm.' },
 { prompt:'AI có thể hỗ trợ biên tập ở khâu nào và rủi ro là gì?', hint:'Hỗ trợ đề cương, rà soát, tóm tắt; con người xác minh, kiểm bản quyền, bảo mật, chịu trách nhiệm trước xuất bản.' },
]

export const V1_META: Record<string, Pick<WritingTask,'kind'|'tracks'>> = {
 W01:{kind:'skill',tracks:['reporter','editor']}, W02:{kind:'skill',tracks:['editor']}, W03:{kind:'skill',tracks:['editor','reporter','admin']},
 W04:{kind:'skill',tracks:['radio']}, W05:{kind:'skill',tracks:['editor','radio','reporter']}, W06:{kind:'composite',tracks:['editor','reporter','radio']}, W07:{kind:'skill',tracks:['reporter','editor']},
}
export { WRITING_V1 }
