import { question, type Question } from './types'
/**
 * Bổ sung V2.1 (16/12/2026) để đủ 5 đề cố định Tiếng Anh. Câu hỏi, bài đọc và bài điền từ do SanSan tự biên soạn,
 * bối cảnh công sở/báo chí/phát thanh giả định, mức luyện tham khảo B1–B2. Không phải đề chính thức.
 */
type Row = [number, string, string, string, string, string, string]
const group = (topic: string, rows: Row[], passage?: string): Question[] => rows.map(([n, prompt, correct, a, b, c, explanation]) => question('english', topic, n, '', prompt, correct, [a, b, c], explanation, passage))

/** Câu khó hơn mức mặc định của chủ đề (đảo ngữ, điều kiện đảo, mệnh đề rút gọn…). */
export const ENGLISH_HARD = new Set(['english-grammar-52', 'english-grammar-60', 'english-grammar-67', 'english-grammar-69', 'english-grammar-75', 'english-grammar-79', 'english-vocabulary-55', 'english-vocabulary-56', 'english-error-33', 'english-error-38', 'english-error-40'])

const r10 = 'Community radio stations are small, non-profit broadcasters that serve a particular town or group of people. Most of their presenters are volunteers who live in the area they cover. Because the stations are local, they can report on issues that national media usually ignore, such as a school closing or a road that floods every rainy season. Their budgets are tiny, however, and many depend on donations and small grants. Some stations have started training young people to produce their own programmes. This not only reduces costs but also brings new voices to the air. Critics argue that volunteer reporters may lack professional skills, but supporters reply that local knowledge is a skill in itself.'
const r11 = 'Fact-checking teams have grown rapidly in newsrooms over the past decade. Their job is to examine claims made by politicians, companies and viral social media posts, and to rate how accurate those claims are. A typical fact-check explains the claim, presents the evidence and gives a clear verdict. The process can take several days, because checkers must find original documents and contact the people involved. One challenge is speed: a false claim can reach millions of people within hours, while the correction arrives much later and reaches fewer readers. For this reason, some teams now focus on “prebunking” — warning audiences about common types of misleading content before they encounter it.'
const r12 = 'When the national broadcaster moved its headquarters to a new building, staff were asked to give up their individual desks. Instead, they would use shared “hot desks” and book meeting rooms through an app. Managers said the change would save space and encourage people from different departments to work together. Six months later, an internal survey produced mixed results. Most employees liked the modern equipment and the bright, open spaces. However, many reporters complained that the open floor was too noisy for phone interviews, and some said they wasted time each morning looking for a free desk. The company has since created several quiet rooms and is testing a system that shows available desks in real time.'
const r13 = 'Archive footage — film and video recorded in the past — is a valuable resource for documentary makers. It allows viewers to see events as they actually happened. Yet using it is rarely simple. First, producers must find out who owns the rights, which can be difficult when the original company no longer exists. Second, old film is fragile and may need expensive restoration before it can be broadcast. Finally, archive images can be misleading if they are shown without context. A clip of a crowded street, for example, might be from a different year or a different city than the one being discussed. Responsible producers therefore label archive material clearly and check its origin carefully.'
const r14 = 'Mai Anh started her career as a radio newsreader. After ten years, her station asked her to host a new evening programme that combined news, music and listener calls. At first she was nervous, because reading a script is very different from talking freely for two hours. She prepared by listening to recordings of experienced hosts and by practising with colleagues who pretended to be callers. Her biggest surprise was how much listeners wanted to share their own stories. Within a year, the programme became the station’s most popular evening show. Mai Anh says the key lesson was simple: a good host speaks less and listens more.'
const r15 = 'A growing number of news organisations now ask readers to pay for online content through subscriptions. For years, most websites offered their articles for free and relied on advertising. However, advertising income fell sharply as large technology platforms attracted most of the money. Subscriptions offer a more stable source of revenue, but they also create a dilemma. If the most important reporting is hidden behind a paywall, people who cannot afford to pay may be less informed. To address this, some outlets keep public-interest stories, such as health warnings and election information, free for everyone. Others offer discounted subscriptions to students and older readers.'

const c7 = 'Radio remains one of the most (1) ____ media in rural areas, where internet access can be limited. A small battery-powered radio is cheap and easy to carry, (2) ____ makes it ideal during storms and power cuts. In emergencies, local stations often work closely (3) ____ the authorities to broadcast warnings and instructions. To be effective, these messages must be short, clear and (4) ____ regularly. Many stations also translate key information into local languages so that no one is (5) ____ behind.'
const c8 = 'Writing a headline is a skill that many young journalists (1) ____. A good headline must be accurate, short and interesting at the same time. It should tell readers what the story is about (2) ____ exaggerating. Editors often warn against “clickbait” — headlines that promise more than the article (3) ____. Such headlines may attract clicks in the short term, but they damage the publication’s (4) ____ over time. The best approach is to write the story first and then choose the words that (5) ____ represent its main point.'
const c9 = 'Many organisations now hold meetings online. Although video calls save travel time, they (1) ____ their own challenges. Participants may join late (2) ____ of connection problems, and it is harder to read body language on a small screen. To make online meetings work, the organiser should send the agenda (3) ____ advance and keep the meeting short. It also helps to ask each participant to turn (4) ____ their microphone when they are not speaking. Finally, a short written summary sent after the meeting makes sure that everyone knows what was (5) ____.'
const c10 = 'Photographs can tell a story more powerfully than words, but they can also be (1) ____. Today, almost anyone can edit an image with a phone application. For this reason, news agencies have strict rules about what photographers are (2) ____ to change. Adjusting brightness or contrast is usually acceptable, (3) ____ adding or removing objects is not. When an image has been altered for illustration, it must be clearly (4) ____ as such. These rules help protect the trust (5) ____ readers place in news photography.'

export const ENGLISH_V3: Question[] = [
...group('grammar', [
[49,'The documentary ____ by over two million people since it was released.','has been watched','has watched','was watching','is watched','Since + mốc thời gian → hiện tại hoàn thành; phim “được xem” → bị động: has been watched.'],
[50,'I would rather you ____ the draft before the meeting tomorrow.','sent','send','will send','have sent','Would rather + chủ ngữ khác + quá khứ đơn để nói mong muốn ở hiện tại/tương lai.'],
[51,'The committee recommended that the broadcast ____ until further notice.','be suspended','is suspended','was suspended','will be suspended','Recommend that + thức giả định (be + V3 khi bị động): be suspended.'],
[52,'Hardly ____ the broadcast started when the power went out.','had','did','was','has','Cấu trúc đảo ngữ Hardly had + S + V3 … when + quá khứ đơn.'],
[53,'The more carefully you check your facts, ____ mistakes you will make.','the fewer','the less','fewer','the few','So sánh kép The more…, the + so sánh hơn; mistakes đếm được → the fewer.'],
[54,'She is used to ____ early for the morning show.','getting up','get up','got up','have got up','Be used to + V-ing: đã quen với việc gì.'],
[55,'The interview ____ when the fire alarm rang.','was being recorded','was recording','has been recorded','is recorded','Hành động đang diễn ra trong quá khứ, chủ ngữ là vật bị tác động → quá khứ tiếp diễn bị động.'],
[56,'____ the heavy rain, the outdoor event went ahead as planned.','Despite','Although','Because of','Even','Despite + cụm danh từ diễn tả sự tương phản; Although cần mệnh đề; Because of sai nghĩa.'],
[57,'This is the first time our station ____ a live debate.','has hosted','hosts','hosted','is hosting','This is the first time + hiện tại hoàn thành.'],
[58,'The manager had the technician ____ the microphone.','check','to check','checked','checking','Have + người + V nguyên mẫu: nhờ/yêu cầu ai làm gì.'],
[59,'We need someone ____ can speak both English and French.','who','which','whom','whose','Đại từ quan hệ làm chủ ngữ, chỉ người → who.'],
[60,'Had the editor checked the figures, the error ____.','would have been avoided','would be avoided','will be avoided','had been avoided','Điều kiện loại 3 đảo ngữ (Had + S + V3), mệnh đề chính would have + V3; lỗi “được tránh” → bị động.'],
[61,'Each of the candidates ____ given ten minutes to present.','was','were','have been','are','Each of + danh từ số nhiều → động từ số ít.'],
[62,'He denied ____ the confidential document to the press.','leaking','to leak','leak','to have leak','Deny + V-ing.'],
[63,'The camera crew will arrive at 7 a.m., ____?','won’t they','will they','don’t they','aren’t they','Câu hỏi đuôi: mệnh đề khẳng định với will → won’t; crew (nhóm người) dùng they.'],
[64,'By next June, she ____ at the station for ten years.','will have worked','will work','has worked','is working','By + mốc tương lai + for + khoảng thời gian → tương lai hoàn thành.'],
[65,'The report was so long ____ nobody finished reading it.','that','as','which','so','Cấu trúc so + tính từ + that + mệnh đề kết quả.'],
[66,'I wish I ____ more time to prepare for the interview yesterday.','had had','had','have had','would have','Wish về quá khứ (yesterday) → quá khứ hoàn thành: had had.'],
[67,'You ____ have told anyone the source’s name; it was a serious mistake.','shouldn’t','mustn’t','needn’t','couldn’t','Shouldn’t have + V3: phê phán việc đã làm trong quá khứ. Needn’t have = không cần làm; couldn’t have = không thể.'],
[68,'The proposal ____ next week is expected to cut production costs.','to be discussed','discussing','discussed','to discuss','Mệnh đề rút gọn chỉ việc sẽ diễn ra (next week) và đề xuất “được thảo luận” → to be discussed.'],
[69,'Not until the results were announced ____ how close the vote had been.','did we realise','we realised','we did realise','had we realise','Not until … đứng đầu câu → đảo ngữ ở mệnh đề chính: did we realise.'],
[70,'There ____ a number of complaints about the new schedule.','have been','has been','is','was being','A number of + danh từ số nhiều → động từ số nhiều.'],
[71,'She spoke so quietly that the audience could hardly hear ____.','her','she','hers','herself','Sau động từ hear cần đại từ tân ngữ: her.'],
[72,'The station is looking for presenters ____ experience in live television.','with','who','having been','which','With + danh từ: có kinh nghiệm. Who/which cần động từ theo sau.'],
[73,'Our team finished the project ____ than we had expected.','much earlier','more early','earliest','more earlier','So sánh hơn của early là earlier; much nhấn mạnh so sánh hơn.'],
[74,'It’s high time we ____ our website’s design.','updated','update','will update','have updated','It’s high time + S + quá khứ đơn: đã đến lúc phải làm.'],
[75,'The guidelines, ____ were revised last year, are now available online.','most of which','most of them','which most','most of that','Mệnh đề quan hệ không xác định với lượng từ: most of which. “Most of them” tạo hai mệnh đề không liên kết.'],
[76,'I’m looking forward to ____ from you soon.','hearing','hear','heard','be heard','Look forward to + V-ing (to là giới từ).'],
[77,'Unless the files ____ by Friday, the deadline will be missed.','are submitted','will be submitted','aren’t submitted','submit','Unless = if not, dùng hiện tại đơn và không thêm phủ định; tệp “được nộp” → bị động.'],
[78,'The presenter, along with her two guests, ____ in the studio now.','is','are','were','have been','Along with không làm thay đổi chủ ngữ chính (The presenter, số ít); now → hiện tại.'],
[79,'____ in 1945, the radio station is one of the oldest in the country.','Founded','Founding','Having founded','To found','Phân từ quá khứ mang nghĩa bị động: đài “được thành lập” năm 1945.'],
[80,'The journalist asked the official whether he ____ the decision the following day.','would announce','will announce','announces','announced','Câu tường thuật lùi thì: will → would; the following day chỉ tương lai trong quá khứ.'],
]),
...group('vocabulary', [
[43,'The documentary ____ light on the daily lives of fishermen.','sheds','makes','gives','takes','Shed light on = làm sáng tỏ.'],
[44,'Reporters must ____ the facts before publishing.','verify','verse','vary','venture','Verify = kiểm chứng, xác minh.'],
[45,'The station received many ____ from listeners after the programme.','complaints','complains','complaining','complainers','Sau many cần danh từ số nhiều: complaints (lời phàn nàn).'],
[46,'The new policy will ____ effect from 1 July.','take','make','have','do','Take effect = có hiệu lực.'],
[47,'The editor asked for a ____ of the 3,000-word report in 200 words.','summary','sum','summit','sermon','Summary = bản tóm tắt.'],
[48,'The company issued a press ____ to announce the merger.','release','relief','relay','reply','Press release = thông cáo báo chí.'],
[49,'The two stations agreed to ____ forces to cover the election.','join','make','build','put','Join forces = hợp sức, chung tay.'],
[50,'Please ____ the form and return it by Monday.','fill in','fill up','fill on','fill over','Fill in a form = điền vào mẫu đơn.'],
[51,'The interview was ____ live on national radio.','broadcast','broadened','brought','broke','Broadcast live = phát sóng trực tiếp (broadcast – broadcast – broadcast).'],
[52,'Her report was praised for its ____ and balance.','accuracy','accurate','accurately','accuse','Sau its cần danh từ: accuracy (sự chính xác).'],
[53,'The deadline is very ____; we cannot change it.','strict','strong','straight','stiff','Strict deadline = hạn chót nghiêm ngặt, không thay đổi.'],
[54,'The government plans to ____ a new law on cybersecurity.','introduce','induce','intrude','interfere','Introduce a law = đưa ra/ban hành luật mới.'],
[55,'The editor-in-chief has the final ____ on what is published.','say','tell','speak','talk','Have the final say = có tiếng nói quyết định.'],
[56,'We need to ____ a balance between speed and accuracy.','strike','hit','beat','knock','Strike a balance = giữ cân bằng.'],
[57,'An ____ source told the newspaper that the deal had been signed.','anonymous','unanimous','ambitious','obvious','Anonymous source = nguồn tin giấu tên.'],
[58,'The audience ____ of farmers, students and local officials.','consisted','composed','included','contained','Consist of = gồm có. Composed cần “was composed of”; included/contained không đi với of.'],
[59,'The broadcast was ____ due to technical problems.','postponed','proposed','posed','possessed','Postpone = hoãn lại.'],
[60,'Journalists should ____ conflicts of interest.','avoid','allow','admit','adopt','Avoid conflicts of interest = tránh xung đột lợi ích.'],
[61,'The survey ____ that most listeners prefer short news bulletins.','indicates','indicts','involves','invites','Indicate that… = cho thấy rằng.'],
[62,'She has a good ____ of local history.','knowledge','knowing','known','acknowledge','Have a good knowledge of = hiểu biết tốt về.'],
[63,'The project went over ____ by 20 percent.','budget','badge','bucket','bulletin','Go over budget = vượt ngân sách.'],
[64,'The new app is very user-____.','friendly','friend','friendship','friendless','User-friendly = dễ sử dụng, thân thiện với người dùng.'],
[65,'The station’s ratings have ____ sharply this year.','risen','raised','arisen','aroused','Rise (nội động từ) – rose – risen: tăng. Raise cần tân ngữ.'],
[66,'The spokesperson refused to ____ the reports.','confirm','conform','confine','confide','Confirm = xác nhận.'],
[67,'Please ____ me know if you need any further information.','let','make','allow','have','Let somebody know = báo cho ai biết. Allow cần “to know”.'],
[68,'The minister’s speech ____ a lot of attention.','attracted','attended','attached','attempted','Attract attention = thu hút sự chú ý.'],
[69,'The two reports ____ on several key points.','differ','defer','deter','derive','Differ on = khác nhau về.'],
[70,'He was ____ for the Best Investigative Report award.','nominated','dominated','nominal','denominated','Be nominated for an award = được đề cử giải.'],
]),
...group('error', [
[25,'Choose the underlined part that contains an error: “The news [are] [broadcast] [every hour] [on] this channel.”','are','broadcast','every hour','on','News là danh từ không đếm được, dùng động từ số ít: is.'],
[26,'Choose the underlined part that contains an error: “She [is] [interested] [on] [working] in television.”','on','is','interested','working','Interested in + V-ing.'],
[27,'Choose the underlined part that contains an error: “We [discussed about] the [new] schedule [at] [the meeting].”','discussed about','new','at','the meeting','Discuss là ngoại động từ, không dùng about: discussed the new schedule.'],
[28,'Choose the underlined part that contains an error: “The [equipments] in the studio [were] [replaced] [last year].”','equipments','were','replaced','last year','Equipment không đếm được, không thêm -s; động từ đi kèm là was.'],
[29,'Choose the underlined part that contains an error: “If he [will finish] the edit [today], we [can] publish [it] tonight.”','will finish','today','can','it','Mệnh đề if loại 1 dùng hiện tại đơn: finishes.'],
[30,'Choose the underlined part that contains an error: “Every [listeners] [has] the right [to] [complain] about the programme.”','listeners','has','to','complain','Every + danh từ số ít: every listener.'],
[31,'Choose the underlined part that contains an error: “The [reporter] [which] interviewed the mayor [has] won [an award].”','which','reporter','has','an award','Đại từ quan hệ chỉ người: who.'],
[32,'Choose the underlined part that contains an error: “She [didn’t] [went] to the press [conference] [yesterday].”','went','didn’t','conference','yesterday','Sau did/didn’t dùng động từ nguyên mẫu: go.'],
[33,'Choose the underlined part that contains an error: “[Having finished] the report, [the computer] [was turned off] [by] her.”','the computer','Having finished','was turned off','by','Lỗi phân từ treo: chủ ngữ của Having finished phải là người (she), ví dụ: “Having finished the report, she turned off the computer.”'],
[34,'Choose the underlined part that contains an error: “There [is] [many] reasons [why] the show [was cancelled].”','is','many','why','was cancelled','Many reasons (số nhiều) → There are.'],
[35,'Choose the underlined part that contains an error: “The [most] [important] thing is [to checking] [the facts].”','to checking','most','important','the facts','Sau is dùng to + V nguyên mẫu: to check.'],
[36,'Choose the underlined part that contains an error: “Neither the editor [or] the reporter [was] [aware] [of] the mistake.”','or','was','aware','of','Cặp liên từ đúng là neither… nor.'],
[37,'Choose the underlined part that contains an error: “This is the [more] [interesting] programme [I have] [ever] watched.”','more','interesting','I have','ever','Có “I have ever watched” → so sánh nhất: the most interesting.'],
[38,'Choose the underlined part that contains an error: “The [number of] listeners [have] [grown] [rapidly] this year.”','have','number of','grown','rapidly','The number of + danh từ số nhiều → động từ số ít: has grown.'],
[39,'Choose the underlined part that contains an error: “He [suggested] [me] [to apply] for the [position].”','me','suggested','to apply','position','Suggest không đi với tân ngữ người + to V; đúng: suggested that I (should) apply / suggested applying.'],
[40,'Choose the underlined part that contains an error: “[Despite of] the [delay], the programme [was] [well received].”','Despite of','delay','was','well received','Despite không đi với of (dùng despite hoặc in spite of).'],
]),
...group('reading', [
[37,'What is the passage mainly about?','The role and challenges of community radio stations','How to become a professional radio presenter','Why national media ignore local news','The history of radio broadcasting','Bài nói về đài cộng đồng: phục vụ địa phương, ngân sách hạn chế, đào tạo người trẻ, tranh luận về kỹ năng.'],
[38,'Who are most of the presenters at community radio stations?','Volunteers living in the area','Professional journalists from the capital','Retired national broadcasters','Students paid by the government','Most of their presenters are volunteers who live in the area they cover.'],
[39,'According to the passage, how do some stations reduce costs?','By training young people to make programmes','By selling advertising to large companies','By broadcasting national news only','By closing during the rainy season','Some stations have started training young people… This not only reduces costs…'],
[40,'What do supporters of community radio believe?','Local knowledge is a valuable skill','Volunteers should be replaced by professionals','Community radio needs no funding','National media cover local issues well','Supporters reply that local knowledge is a skill in itself.'],
], r10),
...group('reading', [
[41,'What does a typical fact-check include?','The claim, the evidence and a clear verdict','Only the opinion of the reporter','A list of advertisers','An interview with readers','A typical fact-check explains the claim, presents the evidence and gives a clear verdict.'],
[42,'Why can the fact-checking process take several days?','Checkers must find original documents and contact people','Fact-checkers work only at weekends','Editors must approve every word twice','The internet is too slow in newsrooms','… checkers must find original documents and contact the people involved.'],
[43,'What problem with speed does the passage describe?','False claims spread faster and wider than corrections','Fact-checkers publish too quickly','Readers ignore viral posts','Corrections reach more people than false claims','A false claim can reach millions within hours, while the correction arrives later and reaches fewer readers.'],
[44,'The word “prebunking” in the passage refers to ____.','warning audiences before they see misleading content','correcting false claims after they spread','deleting social media posts','checking facts after publication','Prebunking: warning audiences about misleading content before they encounter it.'],
], r11),
...group('reading', [
[45,'Why did managers introduce hot desks?','To save space and encourage cooperation','To reduce the number of employees','To give each reporter a private office','To make staff work from home','Managers said the change would save space and encourage people from different departments to work together.'],
[46,'What did most employees like about the new building?','The modern equipment and bright spaces','The quiet atmosphere for phone calls','Having their own desks','The longer working hours','Most employees liked the modern equipment and the bright, open spaces.'],
[47,'What was a common complaint from reporters?','The open floor was too noisy for interviews','The meeting rooms were too large','The app was too expensive','The building was too far from the city','Many reporters complained that the open floor was too noisy for phone interviews.'],
[48,'What can be inferred about the company’s response?','It is willing to adjust the system based on feedback','It plans to return to individual desks','It ignored the survey results','It will close the new building','The company created quiet rooms and is testing a real-time desk system → điều chỉnh theo phản hồi.'],
], r12),
...group('reading', [
[49,'Why is archive footage valuable for documentaries?','It shows events as they actually happened','It is always free to use','It never needs restoration','It is easy to find the owner','It allows viewers to see events as they actually happened.'],
[50,'Which difficulty is NOT mentioned in the passage?','Archive footage is usually in a foreign language','Finding out who owns the rights','Old film may need expensive restoration','Images can mislead without context','Bài nêu bản quyền, phục chế, thiếu bối cảnh; không nhắc ngôn ngữ.'],
[51,'The word “fragile” in the passage is closest in meaning to ____.','easily damaged','very valuable','extremely old','hard to find','Fragile = dễ hư hỏng.'],
[52,'What do responsible producers do, according to the passage?','Label archive material and check its origin','Avoid using any archive footage','Show clips without explanations','Change the date of old footage','Responsible producers label archive material clearly and check its origin carefully.'],
], r13),
...group('reading', [
[53,'Why was Mai Anh nervous at first?','Talking freely is very different from reading a script','She had never worked in radio before','She disliked music programmes','The programme was broadcast in the morning','Reading a script is very different from talking freely for two hours.'],
[54,'How did Mai Anh prepare for the new programme?','She listened to experienced hosts and practised with colleagues','She took a course abroad','She wrote a script for every minute','She interviewed famous musicians','She listened to recordings of experienced hosts and practised with colleagues.'],
[55,'What surprised Mai Anh most?','How much listeners wanted to share their stories','How few people called the programme','How easy it was to read the news','How long the programme lasted','Her biggest surprise was how much listeners wanted to share their own stories.'],
[56,'What is the main lesson Mai Anh learned?','A good host speaks less and listens more','A host should always follow a script','Music is more important than news','Popular shows need famous guests','A good host speaks less and listens more.'],
], r14),
...group('reading', [
[57,'Why did many news websites start asking for subscriptions?','Advertising income fell sharply','Readers asked to pay for articles','Governments required it by law','Printing costs increased','Advertising income fell sharply as large technology platforms attracted most of the money.'],
[58,'What dilemma do subscriptions create?','People who cannot pay may be less informed','Journalists will lose their jobs','Advertising will become more expensive','Websites will become slower','If important reporting is behind a paywall, people who cannot afford it may be less informed.'],
[59,'Which type of story do some outlets keep free?','Public-interest stories such as health warnings','Celebrity news and entertainment','Long investigative reports only','Sports results from other countries','Some outlets keep public-interest stories, such as health warnings and election information, free.'],
[60,'What is the author’s attitude towards subscriptions?','Balanced, showing both benefits and problems','Strongly against all paywalls','Completely enthusiastic','Uninterested in the topic','Tác giả nêu lợi ích (doanh thu ổn định) và vấn đề (người không trả tiền), cùng giải pháp → cân bằng.'],
], r15),
...group('cloze', [
[31,'Choose the best word for blank (1).','accessible','access','accessing','accessibly','Sau the most cần tính từ: accessible (dễ tiếp cận).'],
[32,'Choose the best word for blank (2).','which','what','who','that','Which thay cho cả mệnh đề phía trước (sau dấu phẩy).'],
[33,'Choose the best word for blank (3).','with','to','for','by','Work closely with = phối hợp chặt chẽ với.'],
[34,'Choose the best word for blank (4).','repeated','repeat','repeating','repetition','Song song với short, clear (tính từ/phân từ): must be … repeated.'],
[35,'Choose the best word for blank (5).','left','let','leaving','leave','Leave somebody behind → bị động: no one is left behind.'],
], c7),
...group('cloze', [
[36,'Choose the best word for blank (1).','underestimate','undertake','undergo','understate','Underestimate = đánh giá thấp (kỹ năng viết tít).'],
[37,'Choose the best word for blank (2).','without','despite','unless','except','Without + V-ing: mà không phóng đại.'],
[38,'Choose the best word for blank (3).','delivers','delivering','deliver','delivery','Chủ ngữ số ít the article → delivers (đáp ứng được).'],
[39,'Choose the best word for blank (4).','credibility','credible','credit','creditor','Sau tính từ sở hữu cần danh từ: credibility (uy tín).'],
[40,'Choose the best word for blank (5).','accurately','accurate','accuracy','accurateness','Bổ nghĩa cho động từ represent → trạng từ accurately.'],
], c8),
...group('cloze', [
[41,'Choose the best word for blank (1).','bring','take','make','give','Bring challenges = mang lại thách thức.'],
[42,'Choose the best word for blank (2).','because','instead','in spite','regardless','Because of = vì.'],
[43,'Choose the best word for blank (3).','in','on','at','by','In advance = trước.'],
[44,'Choose the best word for blank (4).','off','up','down','over','Turn off the microphone = tắt micro.'],
[45,'Choose the best word for blank (5).','decided','deciding','decide','decision','What was decided = những gì đã được quyết định (bị động).'],
], c9),
...group('cloze', [
[46,'Choose the best word for blank (1).','misleading','mislead','misled','misleads','Be + tính từ: misleading (gây hiểu lầm).'],
[47,'Choose the best word for blank (2).','allowed','let','accepted','admitted','Be allowed to + V: được phép.'],
[48,'Choose the best word for blank (3).','but','so','because','or','Tương phản giữa điều chấp nhận được và không được: but.'],
[49,'Choose the best word for blank (4).','labelled','labelling','label','labels','Must be + V3 (bị động): labelled.'],
[50,'Choose the best word for blank (5).','that','what','who','where','Mệnh đề quan hệ bổ nghĩa cho the trust: that.'],
], c10),
]
