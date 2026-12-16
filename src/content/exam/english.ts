import { question, type Question } from './types'
type Row = [number, string, string, string, string, string, string]
const group = (topic: string, rows: Row[], passage?: string): Question[] => rows.map(([n,prompt,correct,a,b,c,explanation]) => question('english', topic,n,'',prompt,correct,[a,b,c],explanation,passage))
export const ENGLISH_TOPICS = [
  {id:'grammar', name:'Ngữ pháp'}, {id:'vocabulary', name:'Từ vựng & collocations'}, {id:'reading', name:'Đọc hiểu'}, {id:'cloze', name:'Điền từ theo ngữ cảnh'},
]
const reading1 = 'A regional newsroom introduced a verification desk after several inaccurate stories had been shared online. Instead of publishing every report immediately, reporters now send doubtful claims to the desk. Two editors check the original source, contact relevant officials when necessary, and compare the evidence with previous reports. The process sometimes delays publication, but the number of corrections has fallen significantly. The editor-in-chief says speed remains important; however, accuracy must come first.'
const reading2 = 'A public radio station surveyed listeners about a new morning programme. Most respondents wanted shorter segments, more practical information, and fewer repeated announcements. The producers tested a revised schedule for four weeks. During the trial, audience feedback was collected through email and telephone calls. Although the programme attracted more listeners, the station decided to review the schedule again before making permanent changes. The team also planned to improve access for listeners with disabilities.'
const reading3 = 'Mina, an editor at a digital newspaper, manages a small team covering education. When a reporter suggested a story based on a viral post, she asked him to contact the school and speak to parents before writing. The school confirmed that a policy had changed but explained that the online post exaggerated its effect. Mina instructed the reporter to include the school’s explanation and distinguish verified facts from opinions. The final article received fewer clicks than the viral post, yet readers praised its clear explanation.'
const reading4 = 'Last month, a local council launched an online portal for public services. Residents can now submit applications and track their status without visiting the office. The council has retained a help desk for people who are unfamiliar with digital technology. Officials will assess the portal after six months using processing time, user satisfaction and accessibility as indicators. They emphasised that the project is intended to improve service quality rather than simply reduce staff numbers.'
const cloze1 = 'Before a news report is published, its facts should be (1) ____ carefully. Sources must be identified, and information from a single social media account should not be treated (2) ____ reliable evidence. When an error is discovered, the newsroom should issue a correction (3) ____. This practice helps readers maintain their (4) ____ in the organisation. Editors also encourage reporters to ask questions whenever they are uncertain (5) ____ a claim.'
const cloze2 = 'The station is preparing a special broadcast (1) ____ the development of local communities. Each producer is responsible (2) ____ a particular segment. The team will interview residents, review official data and obtain permission (3) ____ recording sensitive material. All scripts must be submitted by Friday so that editors have enough time (4) ____ them. If technical problems occur, the team will use a backup plan to ensure the programme goes (5) ____ air as scheduled.'
export const ENGLISH = [
...group('grammar', [
[1,'The editor usually ____ the headlines before publication.','checks','check','checking','checked','Usually + hiện tại đơn; chủ ngữ ngôi 3 số ít dùng checks.'],
[2,'The report ____ by two editors yesterday.','was reviewed','is reviewed','reviewed','has reviewed','Yesterday → quá khứ đơn; report được duyệt → bị động was reviewed.'],
[3,'We ____ three sources so far this morning.','have contacted','contact','had contacted','are contact','So far nhấn mạnh kết quả đến hiện tại → present perfect.'],
[4,'If the facts are not confirmed, we ____ the story.','will postpone','postponed','would have postponed','had postponed','Câu điều kiện loại 1: if + hiện tại đơn, will + động từ.'],
[5,'The reporter ____ in Seoul for two years before she moved to Hanoi.','had worked','has worked','works','will work','Hành động diễn ra trước một mốc quá khứ → past perfect.'],
[6,'The information ____ on the official website is reliable.','published','publishing','publish','publishes','Rút gọn mệnh đề quan hệ bị động: information which was published.'],
[7,'Neither of the two reports ____ complete.','is','are being','have','were have','Neither of + danh từ số nhiều thường dùng động từ số ít trong ngữ pháp chuẩn.'],
[8,'The journalist asked me where I ____ the documents.','had found','have find','do find','will found','Câu hỏi gián tiếp: đảo về trật tự chủ ngữ + động từ; lùi thì phù hợp.'],
[9,'The news was ____ surprising that everyone wanted to read it.','so','such','too','very','So + adjective + that. Such + (a/an) + adjective + noun.'],
[10,'You should avoid ____ unverified information.','sharing','share','to share','shared','Avoid + V-ing.'],
[11,'The director decided ____ the programme until next week.','to delay','delaying','delay','delayed','Decide + to-infinitive.'],
[12,'Despite ____ tired, she finished editing the article.','being','was','be','to be','Despite + noun/V-ing, không dùng mệnh đề trực tiếp.'],
[13,'This is the journalist ____ interview won an award.','whose','who','whom','which','Whose chỉ sở hữu: interview của journalist.'],
[14,'The meeting starts ____ 9 a.m. on Monday.','at','in','on','by the','At dùng với thời điểm đồng hồ.'],
[15,'The team has been working on the series ____ October.','since','for','during','from last','Since + mốc thời gian; for + khoảng thời gian.'],
[16,'There is ____ information available about the incident.','little','few','many','a few','Information là danh từ không đếm được; little biểu thị ít.'],
[17,'We need ____ sources than we had yesterday.','more','most','much','the more of','So sánh hơn more ... than.'],
[18,'The report must ____ before noon.','be submitted','submit','submitted','be submitting','Modal + be + past participle cho bị động.'],
[19,'By next Friday, the editors ____ the entire series.','will have finished','have finishing','had finished','will finished','By + mốc tương lai → future perfect cho việc hoàn tất trước mốc.'],
[20,'She speaks English ____ than her colleague.','more fluently','most fluent','fluent','more fluent','Bổ nghĩa cho speaks dùng trạng từ fluently; than → so sánh hơn.'],
[21,'I wish I ____ enough time to attend the training today.','had','have','will have','am having','Wish về hiện tại chưa đúng sự thật → past simple.'],
[22,'The producer suggested that we ____ the interview again.','record','records','recorded yesterday','recording','Suggest that + subject + base form trong cấu trúc giả định.'],
[23,'Unless you ____ the source, do not use the quotation.','verify','will verify','verified','have verifying','Unless = if not; dùng hiện tại đơn trong mệnh đề điều kiện.'],
[24,'The article, ____ was published on Tuesday, received many comments.','which','who','whose','where','Which thay danh từ chỉ vật trong mệnh đề quan hệ không xác định.'],
[25,'The number of readers ____ increased this month.','has','have','are','were','The number of + plural noun → chủ ngữ số ít. A number of → số nhiều.'],
[26,'Not only the producers but also the editor ____ attending the meeting.','is','are','have','be','Với not only ... but also, động từ hòa hợp chủ ngữ gần nhất: editor.'],
[27,'The manager would rather the team ____ the deadline.','met','meet yesterday','will meet','meeting','Would rather + chủ ngữ khác + quá khứ đơn diễn đạt mong muốn.'],
[28,'She had the technician ____ the microphone.','test','to test','tested','testing about','Causative have + person + base verb: nhờ ai làm gì.'],
[29,'Please let me know as soon as the programme ____.','ends','will end','ended yesterday','end','Mệnh đề thời gian với as soon as dùng hiện tại đơn cho tương lai.'],
[30,'The editor is accustomed to ____ under pressure.','working','work','worked','be work','Be accustomed to + noun/V-ing (to là giới từ).'],
]),
...group('vocabulary', [
[1,'A journalist must ____ the accuracy of a claim before using it.','verify','invent','ignore','advertise','Verify = xác minh; verify the accuracy là kết hợp tự nhiên.'],
[2,'An official ____ provides information on behalf of an institution.','spokesperson','subscriber','photographer','spectator','Spokesperson = người phát ngôn.'],
[3,'The editor issued a ____ after discovering the original error.','correction','subscription','translation','promotion','Correction = cải chính/sửa lỗi.'],
[4,'The article should be ____ and free from personal bias.','impartial','irrelevant','ambiguous','fictional','Impartial = công bằng, không thiên vị.'],
[5,'The programme will be ____ live at 7 p.m.','broadcast','printed','reserved','uploaded yesterday','Broadcast live = phát sóng trực tiếp.'],
[6,'A ____ is the title of a news story.','headline','captioner','deadline','footage','Headline = tiêu đề tin bài; deadline = hạn chót.'],
[7,'We need to ____ a deadline, not simply set one.','meet','make up','lose','take off','Meet a deadline = hoàn thành đúng hạn.'],
[8,'The broadcaster aims to ____ public awareness of the issue.','raise','rise','arise','lift up to','Raise awareness = nâng cao nhận thức.'],
[9,'A reliable source should be ____ and accountable.','credible','confidentiality','incredible always','random','Credible = đáng tin, có cơ sở.'],
[10,'A short summary placed below a headline is often called a ____.','subheading','transmitter','microphone','subscription','Subheading/deck là phần tiêu đề phụ hoặc dòng tóm tắt.'],
[11,'The team must ____ permission before using copyrighted photographs.','obtain','borrow','produce','perform','Obtain permission = xin/nhận sự cho phép.'],
[12,'The organisation wants to ____ its digital services to rural communities.','expand','reduce away','reject','prevent','Expand services = mở rộng dịch vụ.'],
[13,'We will ____ feedback from listeners to improve the programme.','collect','reveal away','avoid','announce on','Collect feedback = thu thập phản hồi.'],
[14,'A report based on evidence rather than assumptions is ____.','fact-based','unfounded','misleading','speculative','Fact-based = dựa trên dữ kiện.'],
[15,'The producer is responsible for ____ the production schedule.','coordinating','damaging','concealing','misplacing','Coordinate = điều phối, tổ chức sự phối hợp.'],
[16,'The newspaper must ____ with applicable regulations.','comply','compete','consist','compare','Comply with = tuân thủ.'],
[17,'The reporter asked for ____ before recording the interview.','consent','complaint','contentment','competition','Consent = sự đồng ý.'],
[18,'The service is designed to be ____ to people with disabilities.','accessible','accessed by to','unavailable','avoidable','Accessible to = dễ tiếp cận đối với.'],
[19,'The station regularly evaluates audience ____ to improve quality.','satisfaction','isolation','restriction','objection only','Audience satisfaction = mức độ hài lòng của công chúng.'],
[20,'The editor checked the ____ of the original quotation.','context','contractor','contest','concert','Context = ngữ cảnh; cần kiểm tra trích dẫn trong ngữ cảnh.'],
]),
...group('reading', [
[1,'Why was the verification desk introduced?','Because inaccurate stories had circulated online.','Because reporters needed more holidays.','Because the newsroom wanted fewer editors.','Because readers requested longer articles.','Câu đầu nêu lý do: several inaccurate stories had been shared online.'],
[2,'What do the two editors do when necessary?','Contact relevant officials.','Publish without reviewing.','Delete every previous story.','Ask readers to pay.','Bài đọc nêu contact relevant officials when necessary.'],
[3,'What has happened since the new process began?','Corrections have become less frequent.','All publication is immediate.','The desk has closed.','Every story is rejected.','The number of corrections has fallen significantly.'],
[4,'What is the main message of the passage?','Accuracy should take priority even when checking takes time.','Newsrooms should never publish breaking news.','Official sources must be ignored.','Speed is the only important goal.','Câu cuối xác định accuracy must come first.'],
], reading1),
...group('reading', [
[5,'What did most listeners request?','Shorter segments and more practical information.','Longer announcements.','An evening-only schedule.','No public information.','Đoạn đầu nói shorter segments, more practical information.'],
[6,'How long did the test of the revised schedule last?','Four weeks.','One week.','Six months.','Two years.','The producers tested a revised schedule for four weeks.'],
[7,'How was audience feedback collected?','Through email and telephone calls.','Only at a public meeting.','Through newspaper sales.','Only via social media.','Bài nêu email and telephone calls.'],
[8,'Why did the station not immediately make the changes permanent?','It wanted to review the schedule again.','There were no listeners.','The team had stopped working.','The trial had never started.','Dù tăng người nghe, đài quyết định đánh giá thêm.'],
], reading2),
...group('reading', [
[9,'What was the original basis for the reporter’s proposed story?','A viral online post.','An official research paper.','A newspaper advertisement.','A television interview.','The reporter suggested a story based on a viral post.'],
[10,'What did the school clarify?','The policy had changed, but the post exaggerated its effect.','No policy had ever changed.','The post was written by Mina.','The school had closed permanently.','Đáp án bám trực tiếp lời giải thích của trường.'],
[11,'What did Mina tell the reporter to distinguish?','Verified facts and opinions.','Text and photographs only.','Advertising and subscription fees.','Morning and evening news.','Mina yêu cầu phân biệt facts from opinions.'],
[12,'What can be inferred about the final article?','It valued clarity and accuracy above attracting clicks.','It was published without verification.','It copied the viral post.','It generated no feedback.','Bài được khen vì giải thích rõ dù ít lượt nhấp hơn.'],
], reading3),
...group('reading', [
[13,'What is one benefit of the online portal?','Residents can track applications remotely.','Residents must visit the office more often.','Applications are no longer accepted.','The council can stop all services.','Track their status without visiting the office.'],
[14,'Why was the help desk retained?','To assist people unfamiliar with digital technology.','To increase waiting times.','To replace the portal completely.','To advertise products.','Help desk hỗ trợ người chưa quen công nghệ.'],
[15,'Which is NOT mentioned as an evaluation indicator?','Advertising revenue.','Processing time.','User satisfaction.','Accessibility.','Ba chỉ số được nêu là thời gian xử lý, hài lòng, tiếp cận.'],
[16,'When will the council assess the portal?','After six months.','After four weeks.','Next day.','After three years.','Officials will assess the portal after six months.'],
], reading4),
...group('cloze', [
[1,'Blank (1)','checked','check','checking','checks','Should be + past participle: should be checked.'],
[2,'Blank (2)','as','with','by','at','Treat A as B = coi A là B.'],
[3,'Blank (3)','promptly','prompt','promptness','more prompt than','Trạng từ promptly bổ nghĩa issue.'],
[4,'Blank (4)','trust','deadline','equipment','broadcast','Maintain trust = duy trì niềm tin.'],
[5,'Blank (5)','about','across','between','under','Uncertain about = không chắc về.'],
], cloze1),
...group('cloze', [
[6,'Blank (1)','about','during','below','across of','Broadcast about a subject = chương trình về chủ đề.'],
[7,'Blank (2)','for','with','of','at','Responsible for = chịu trách nhiệm về.'],
[8,'Blank (3)','before','unless','despite of','until after always','Obtain permission before recording.'],
[9,'Blank (4)','to review','reviewing them to','reviewed','review','Enough time to + động từ.'],
[10,'Blank (5)','on','in','into','above','Go on air = lên sóng.'],
], cloze2),
]
