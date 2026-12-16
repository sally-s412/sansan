import { question, type Question } from './types'
/**
 * Bổ sung V2 (16/12/2026). Câu hỏi, bài đọc và bài điền từ do SanSan tự biên soạn,
 * bối cảnh công sở/báo chí giả định, mức luyện tham khảo B1–B2. Không phải đề chính thức.
 */
type Row = [number, string, string, string, string, string, string]
const group = (topic: string, rows: Row[], passage?: string): Question[] => rows.map(([n, prompt, correct, a, b, c, explanation]) => question('english', topic, n, '', prompt, correct, [a, b, c], explanation, passage))

const r5 = 'In March, a provincial radio station began broadcasting a weekly programme for farmers. Each episode lasts thirty minutes and combines weather forecasts, market prices and interviews with agricultural experts. At first, the producers recorded every interview in the studio. However, many farmers said they could not travel to the city, so the team started recording on farms instead. Listeners now hear the sounds of the fields and the voices of people they recognise. According to the station, the number of calls to the programme has doubled since the change.'
const r6 = 'Many newsrooms now publish corrections openly instead of quietly changing articles. A short note at the end of the story explains what was wrong and when it was fixed. Some editors worried that admitting mistakes would damage trust. Research by several media organisations suggests the opposite: readers tend to trust outlets that are honest about their errors. Nevertheless, a correction is not a replacement for careful checking. A newsroom that publishes too many corrections may still appear careless, however transparent it is.'
const r7 = 'The city library has introduced a digital archive of old newspapers. Volunteers scanned more than 40,000 pages over two years, and the archive can now be searched by keyword. Researchers, students and family historians are among its most frequent users. Because some pages were damaged, the scanning software occasionally misreads words, so the library advises users to check the original image before quoting. The project was funded by a grant, which will end next year. The library is looking for new partners to keep the archive online.'
const r8 = 'Hoa has worked as a video editor for six years. Last year she joined a team that produces short explainers for social media. The format was new to her: each video had to tell a complete story in less than ninety seconds, often without sound, because many viewers watch on their phones in public places. Hoa learned to rely on clear captions and simple graphics. She says the hardest part is deciding what to leave out. “A long programme forgives small detours,” she explains, “but a short video has no room for them.”'
const r9 = 'A government agency recently launched a public consultation on a draft regulation about advertising on digital platforms. Citizens and businesses can submit comments through an online form for sixty days. The agency has promised to publish a summary of the comments it receives and explain which suggestions were accepted. Some media groups welcomed the consultation but asked for a longer period, arguing that the draft is technical and requires careful study. The agency replied that it would consider extending the deadline if many organisations made the same request.'

const c3 = 'A press conference is often the first official (1) ____ of information about an event. Reporters should arrive early and prepare their questions (2) ____. During the conference, they need to listen carefully, because officials sometimes announce important details only (3) ____. After the event, a good reporter checks the figures and contacts independent experts (4) ____ writing the story. The aim is to give readers an accurate picture rather (5) ____ simply repeat the official statement.'
const c4 = 'Working in a busy newsroom requires strong teamwork. Editors, reporters and designers depend (1) ____ one another to meet tight deadlines. When a story changes quickly, everyone must be informed (2) ____ delay. Clear communication also (3) ____ the risk of mistakes. For this reason, many teams hold a short meeting every morning to agree (4) ____ priorities. Although these meetings take only fifteen minutes, they help staff (5) ____ confusion later in the day.'
const c5 = 'Podcasts have become a popular way to (1) ____ younger audiences. Unlike live radio, a podcast can be downloaded and played at any time, which makes it (2) ____ for commuters. Producers, however, face strong competition, so they must (3) ____ topics carefully and keep each episode focused. Good sound quality is also essential; listeners quickly stop listening (4) ____ the audio is unclear. Many stations now (5) ____ their best radio programmes into podcast series.'
const c6 = 'Before an interview, a journalist should research the person (1) ____ they are going to meet. It is useful to prepare open questions, (2) ____ encourage detailed answers. During the interview, the journalist should avoid (3) ____ the speaker too often. If an answer is unclear, a polite follow-up question can help. After the interview, quotations must be checked against the recording to make sure they are (4) ____. Finally, the journalist should thank the interviewee and explain (5) ____ the story is likely to be published.'

export const ENGLISH_V2: Question[] = [
...group('grammar', [
[31,'By the time the minister arrived, the reporters ____ for two hours.','had been waiting','have been waiting','were waited','are waiting','Hành động kéo dài tới một mốc quá khứ (by the time + quá khứ đơn) → past perfect continuous.'],
[32,'The new studio, ____ was completed last month, has better sound insulation.','which','that','what','who','Mệnh đề quan hệ không xác định (có dấu phẩy) dùng which cho vật; không dùng that sau dấu phẩy.'],
[33,'If I ____ about the delay earlier, I would have informed the audience.','had known','knew','have known','would know','Câu điều kiện loại 3: if + past perfect, would have + V3.'],
[34,'The press release must ____ before noon.','be approved','approve','approving','be approving','Động từ khuyết thiếu + bị động: must be + V3.'],
[35,'She suggested ____ the interview to Friday.','moving','to move','move','moved','Suggest + V-ing khi không có tân ngữ chỉ người.'],
[36,'Not only ____ the report late, but it also contained several errors.','was','did','it was','had','Đảo ngữ với Not only ở đầu câu: Not only + trợ động từ/to be + chủ ngữ.'],
[37,'The number of online subscribers ____ steadily since January.','has increased','have increased','is increasing since','increase','The number of + danh từ số nhiều → động từ số ít; since → present perfect.'],
[38,'Neither the producer nor the presenters ____ aware of the change.','were','was','is','has been','Neither…nor: động từ hòa hợp với chủ ngữ gần nhất (presenters → were).'],
[39,'The editor asked me where ____ the photographs.','I had taken','had I taken','did I take','I did take','Câu hỏi gián tiếp giữ trật tự chủ ngữ + động từ, lùi thì.'],
[40,'I would rather you ____ the draft to anyone yet.','didn’t send','don’t send','not send','won’t send','Would rather + chủ ngữ khác + quá khứ đơn để nói về hiện tại/tương lai.'],
[41,'The documents ____ to the archive next week.','will be transferred','will transfer','are transferring','transferred','Next week + nghĩa bị động → will be + V3.'],
[42,'It is essential that every reporter ____ the code of conduct.','follow','follows','followed','following','Cấu trúc giả định (subjunctive) sau It is essential that: động từ nguyên mẫu không chia.'],
[43,'Despite ____ little time, the team finished the documentary.','having','have','they had','to have','Despite + danh từ/V-ing; không dùng mệnh đề đầy đủ sau despite.'],
[44,'This is the most reliable source ____ we have found so far.','that','what','whose','where','Sau so sánh nhất, mệnh đề quan hệ xác định thường dùng that.'],
[45,'The broadcast was cancelled ____ the technical failure.','because of','because','although','so that','Because of + cụm danh từ; because + mệnh đề.'],
[46,'Hardly ____ the meeting started when the fire alarm went off.','had','did','was','has','Đảo ngữ Hardly had + S + V3 … when …'],
[47,'You ____ check the facts; the editor has already done it.','needn’t','mustn’t','can’t','shouldn’t to','Needn’t = không cần thiết; mustn’t = cấm, sai nghĩa ở đây.'],
[48,'The guidelines, ____ in 2024, are now being revised.','introduced','introducing','were introduced','which introduced','Rút gọn mệnh đề quan hệ bị động: which were introduced → introduced.'],
]),
...group('vocabulary', [
[21,'The newspaper had to ____ a correction after publishing the wrong figure.','issue','make up','raise','deliver','Collocation: issue a correction (đăng cải chính).'],
[22,'The reporter tried to ____ the claim with two independent sources.','verify','deny','ignore','imply','Verify = kiểm chứng; phù hợp với nguồn độc lập.'],
[23,'The interview was ____ the record, so the official’s name could not be published.','off','out of','beyond','under','Off the record = không chính thức, không được trích danh.'],
[24,'The minister declined to ____ on the rumours.','comment','remark about','talk','mention to','Decline to comment on = từ chối bình luận về.'],
[25,'Our coverage must remain ____ and avoid taking sides.','impartial','partial','biased','emotional','Impartial = khách quan, không thiên vị.'],
[26,'The station reached a(n) ____ with the sponsor about the advertising schedule.','agreement','argument','engagement','achievement','Reach an agreement = đạt được thỏa thuận.'],
[27,'The deadline is very ____; we must submit the script by 5 p.m.','tight','narrow','thin','strict on','Tight deadline = hạn chót gấp.'],
[28,'The documentary ____ attention to the problem of plastic waste.','drew','pulled','took','made','Draw attention to = thu hút sự chú ý tới.'],
[29,'Please ____ the attached file before the meeting.','review','revise up','overlook','look','Review the file = xem xét tài liệu; overlook = bỏ sót.'],
[30,'The company holds the ____ to broadcast the football league.','rights','permissions to','licences of','orders','Broadcasting rights = bản quyền phát sóng.'],
[31,'An anonymous ____ told the newspaper about the plan.','source','resource','origin','sender off','Source = nguồn tin; anonymous source = nguồn tin giấu tên.'],
[32,'The editor asked the team to ____ the article to 600 words.','cut','short','lower','reduce down','Cut an article to … words = cắt gọn bài còn …; “reduce down” thừa từ.'],
[33,'The government will ____ a new policy on data protection next month.','introduce','produce','induce','conduct','Introduce a policy = ban hành/đưa ra chính sách.'],
[34,'Viewers can ____ the programme online after it airs.','stream','flow','pour','float','Stream a programme = xem trực tuyến.'],
[35,'The station’s ____ has grown among people under 30.','audience','spectators','crowd','attendance','Audience = khán/thính giả của chương trình.'],
[36,'Journalists should not accept gifts that could create a ____ of interest.','conflict','fight','battle','clash on','Conflict of interest = xung đột lợi ích.'],
[37,'The report was ____ by several respected experts.','reviewed','viewed over','overseen to','seen through','Review = thẩm định, xem xét; các phương án còn lại không đúng nghĩa/collocation.'],
[38,'The official refused to ____ the information, citing privacy rules.','disclose','enclose','close','expose to','Disclose information = tiết lộ/cung cấp thông tin.'],
[39,'The team worked ____ the clock to finish the live coverage.','around','over','across','through to','Work around the clock = làm việc suốt ngày đêm.'],
[40,'The article contains several ____ claims that need checking.','unverified','unvalued','unvisited','unreturned','Unverified claims = thông tin chưa được kiểm chứng.'],
[41,'The broadcast was ____ because of a power cut.','interrupted','interfered','intervened','introduced','Interrupt = làm gián đoạn; interfere cần with và nghĩa khác.'],
[42,'Before publishing, the photographer must obtain the subject’s ____.','consent','consensus','content','concern','Obtain consent = có được sự đồng ý.'],
]),
...group('error', [
[1,'Choose the underlined part that contains an error: “The editor [have reviewed] [the report] [before] it [was published].”','have reviewed','the report','before','was published','Chủ ngữ số ít The editor → has reviewed.'],
[2,'Choose the underlined part that contains an error: “Each of the reporters [are] responsible [for] [checking] [their own] facts.”','are','for','checking','their own','Each of + danh từ số nhiều dùng động từ số ít: is.'],
[3,'Choose the underlined part that contains an error: “The information [were] [shared] [with] the [public] yesterday.”','were','shared','with','public','Information là danh từ không đếm được → was.'],
[4,'Choose the underlined part that contains an error: “She [has worked] here [since] five years and [knows] [the archive] well.”','since','has worked','knows','the archive','Five years là khoảng thời gian → for five years.'],
[5,'Choose the underlined part that contains an error: “The [programme] was [very] [interested] for [younger viewers].”','interested','programme','very','younger viewers','Tính từ mô tả sự vật gây hứng thú: interesting.'],
[6,'Choose the underlined part that contains an error: “If the source [will confirm] the details, [we] [will publish] the story [tonight].”','will confirm','we','will publish','tonight','Mệnh đề if loại 1 dùng hiện tại đơn: confirms.'],
[7,'Choose the underlined part that contains an error: “[Despite] the [heavy rain], the crew [managed] [filming] the event.”','filming','Despite','heavy rain','managed','Manage + to V: managed to film.'],
[8,'Choose the underlined part that contains an error: “The [number] of complaints [have] fallen [since] the new [policy] began.”','have','number','since','policy','The number of … → động từ số ít: has.'],
[9,'Choose the underlined part that contains an error: “He [asked] me [what] [did I think] [about] the draft.”','did I think','asked','what','about','Câu hỏi gián tiếp không đảo trợ động từ: what I thought.'],
[10,'Choose the underlined part that contains an error: “The meeting [was] [postponed] [because] the [director’s] illness.”','because','was','postponed','director’s','Trước cụm danh từ cần because of.'],
[11,'Choose the underlined part that contains an error: “This is [the] [more] [accurate] report [we have received].”','more','the','accurate','we have received','So sánh nhất với the: the most accurate.'],
[12,'Choose the underlined part that contains an error: “[Every] journalist [should] [respects] the [privacy] of sources.”','respects','Every','should','privacy','Sau should dùng động từ nguyên mẫu: respect.'],
[13,'Choose the underlined part that contains an error: “The photos [which] [was taken] [during] the flood [have been] archived.”','was taken','which','during','have been','Which thay cho The photos (số nhiều) → were taken.'],
[14,'Choose the underlined part that contains an error: “I [look forward] to [hear] [from] you [soon].”','hear','look forward','from','soon','Look forward to + V-ing: hearing.'],
[15,'Choose the underlined part that contains an error: “The [team] [has finished] the script [yesterday] [afternoon].”','has finished','team','yesterday','afternoon','Có mốc quá khứ yesterday → quá khứ đơn: finished.'],
[16,'Choose the underlined part that contains an error: “She [is] [used to] [work] [late] at the newsroom.”','work','is','used to','late','Be used to + V-ing: working.'],
[17,'Choose the underlined part that contains an error: “There [is] [a lot of] [evidences] [supporting] the claim.”','evidences','is','a lot of','supporting','Evidence là danh từ không đếm được → a lot of evidence (động từ is đã đúng).'],
[18,'Choose the underlined part that contains an error: “The [anchor] spoke [so] [quick] that viewers [could not] follow.”','quick','anchor','so','could not','Bổ nghĩa cho động từ spoke cần trạng từ: quickly.'],
[19,'Choose the underlined part that contains an error: “[Although] the story was [important], [but] it [was not] published.”','but','Although','important','was not','Although và but không dùng cùng nhau trong một câu.'],
[20,'Choose the underlined part that contains an error: “The [director] [let] the reporters [to use] the [studio].”','to use','director','let','studio','Let + O + V nguyên mẫu: let the reporters use.'],
[21,'Choose the underlined part that contains an error: “[Neither] of the two [versions] [are] [suitable] for broadcast.”','are','Neither','versions','suitable','Trong văn viết trang trọng (chuẩn thi), Neither of + danh từ số nhiều dùng động từ số ít: is.'],
[22,'Choose the underlined part that contains an error: “We [need] [to discuss] [about] the budget [before] Friday.”','about','need','to discuss','before','Discuss là ngoại động từ, không đi với about.'],
[23,'Choose the underlined part that contains an error: “The [viewers] [whom] [called] the station [were] angry.”','whom','viewers','called','were','Đại từ quan hệ làm chủ ngữ phải là who.'],
[24,'Choose the underlined part that contains an error: “The [new] equipment [are] [much] lighter than [the old one].”','are','new','much','the old one','Equipment không đếm được → is.'],
]),
...group('reading', [
[17,'What is the main idea of the passage?','A radio programme changed its recording method and became more popular','Farmers prefer television to radio','Studio interviews are always better than field recordings','The station plans to stop the programme','Bài nói về việc chuyển sang ghi âm ở trang trại và kết quả tăng cuộc gọi.'],
[18,'Why did the team start recording on farms?','Many farmers could not travel to the city','The studio was being repaired','Experts refused to come to the studio','The station wanted to save money','Câu: many farmers said they could not travel to the city.'],
[19,'Which of the following is NOT mentioned as part of each episode?','Music requests from listeners','Weather forecasts','Market prices','Interviews with experts','Bài liệt kê weather forecasts, market prices, interviews; không nhắc music requests.'],
[20,'According to the station, what happened after the change?','Calls to the programme doubled','The programme became one hour long','Fewer experts took part','The programme moved to television','Câu cuối: the number of calls has doubled since the change.'],
], r5),
...group('reading', [
[21,'What does the passage mainly discuss?','Publishing corrections openly and its effect on trust','How to hide mistakes from readers','Why newsrooms should stop checking facts','The cost of printing newspapers','Toàn bài nói về cải chính công khai và niềm tin của độc giả.'],
[22,'What were some editors worried about?','Admitting mistakes would damage trust','Readers would not read corrections','Corrections would be too long','Research would be too expensive','Some editors worried that admitting mistakes would damage trust.'],
[23,'The word “Nevertheless” in the passage is closest in meaning to ____.','However','Therefore','Similarly','For example','Nevertheless = however, dùng để nêu ý tương phản.'],
[24,'What can be inferred from the last sentence?','Transparency cannot fully compensate for frequent errors','Many corrections always increase trust','Transparent newsrooms never make mistakes','Readers do not notice corrections','Câu cuối: dù minh bạch, quá nhiều cải chính vẫn có thể bị xem là cẩu thả.'],
], r6),
...group('reading', [
[25,'How long did it take volunteers to scan the pages?','Two years','Two months','Six months','Ten years','More than 40,000 pages over two years.'],
[26,'Why does the library advise users to check the original image?','The software sometimes misreads words','The images are often missing','Quoting is not allowed','The archive contains only summaries','Because some pages were damaged, the scanning software occasionally misreads words.'],
[27,'Who is NOT mentioned as a frequent user of the archive?','Advertising agencies','Researchers','Students','Family historians','Bài liệt kê researchers, students, family historians.'],
[28,'What problem does the library face in the future?','The grant funding the project will end','Volunteers have stopped working','The newspapers will be destroyed','The software is no longer available','The project was funded by a grant, which will end next year.'],
], r7),
...group('reading', [
[29,'What was new for Hoa when she joined the team?','Telling a complete story in under ninety seconds','Editing video','Working with captions for television news','Working at night','The format was new to her: under ninety seconds.'],
[30,'Why do many short videos have no sound?','Many viewers watch on phones in public places','Sound equipment is too expensive','Social media platforms ban audio','Hoa prefers silent films','Câu: many viewers watch on their phones in public places.'],
[31,'According to Hoa, what is the hardest part of her job?','Deciding what to leave out','Finding music','Using editing software','Meeting deadlines','She says the hardest part is deciding what to leave out.'],
[32,'What does Hoa mean by “a short video has no room for them”?','Short videos cannot include unnecessary details','Short videos need larger screens','Short videos must be recorded in small rooms','Short videos have no captions','“Them” = small detours; video ngắn không có chỗ cho chi tiết lan man.'],
], r8),
...group('reading', [
[33,'How long is the consultation period?','Sixty days','Six days','Six months','Thirty days','Citizens and businesses can submit comments … for sixty days.'],
[34,'What has the agency promised to do?','Publish a summary of comments and explain accepted suggestions','Accept every suggestion it receives without changes','Cancel the draft regulation if people disagree','Meet each citizen and business in person','The agency has promised to publish a summary … and explain which suggestions were accepted.'],
[35,'Why did some media groups ask for a longer period?','The draft is technical and needs careful study','They disagree with any regulation','The online form does not work','They want to submit comments by post','… arguing that the draft is technical and requires careful study.'],
[36,'Under what condition might the deadline be extended?','If many organisations make the same request','If the minister approves it personally','If no comments are received','If the draft is withdrawn','… would consider extending the deadline if many organisations made the same request.'],
], r9),
...group('cloze', [
[11,'Choose the best word for blank (1).','source','sauce','course','resource of','Source of information = nguồn thông tin.'],
[12,'Choose the best word for blank (2).','in advance','in progress','in case','in time of','Prepare questions in advance = chuẩn bị trước.'],
[13,'Choose the best word for blank (3).','briefly','brief','briefing','briefed','Cần trạng từ bổ nghĩa cho announce: briefly.'],
[14,'Choose the best word for blank (4).','before','until','unless','despite','Kiểm tra và liên hệ chuyên gia trước khi viết bài: before + V-ing.'],
[15,'Choose the best word for blank (5).','than','that','then','as','Cấu trúc rather than.'],
], c3),
...group('cloze', [
[16,'Choose the best word for blank (1).','on','in','at','for','Depend on = phụ thuộc vào.'],
[17,'Choose the best word for blank (2).','without','within','under','against','Without delay = không chậm trễ.'],
[18,'Choose the best word for blank (3).','reduces','reduce','reducing','reduction','Chủ ngữ số ít Clear communication → reduces.'],
[19,'Choose the best word for blank (4).','on','with','in','at','Agree on priorities = thống nhất về các ưu tiên.'],
[20,'Choose the best word for blank (5).','avoid','avoiding','to avoiding','avoided','Help + O + V nguyên mẫu: help staff avoid.'],
], c4),
...group('cloze', [
[21,'Choose the best word for blank (1).','reach','arrive','achieve to','get at','Reach an audience = tiếp cận khán giả.'],
[22,'Choose the best word for blank (2).','convenient','convenience','conveniently','convened','Make it + tính từ: convenient.'],
[23,'Choose the best word for blank (3).','choose','chose','choosing','chosen','Must + V nguyên mẫu: choose.'],
[24,'Choose the best word for blank (4).','if','unless','whereas','although','Người nghe bỏ đi nếu âm thanh không rõ: if.'],
[25,'Choose the best word for blank (5).','turn','take','make up','bring','Turn something into something = chuyển thể thành.'],
], c5),
...group('cloze', [
[26,'Choose the best word for blank (1).','whom','which','whose','where','Tân ngữ chỉ người trong mệnh đề quan hệ: whom (meet whom).'],
[27,'Choose the best word for blank (2).','which','who','what','where','Mệnh đề quan hệ không xác định thay cho open questions: which.'],
[28,'Choose the best word for blank (3).','interrupting','to interrupt','interrupt','interrupted','Avoid + V-ing.'],
[29,'Choose the best word for blank (4).','accurate','accuracy','accurately','accurateness','Be + tính từ: accurate.'],
[30,'Choose the best word for blank (5).','when','what','which','who','Giải thích khi nào bài có thể được đăng: when.'],
], c6),
]
