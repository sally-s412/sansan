import { useEffect, useState, useMemo } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Icon, type IconName } from '../components/icons'
import { useDocumentTitle } from '../components/ui'
import { store, useData } from '../lib/store'
import { examActions } from '../lib/examActions'
import { emptyExam, formatClock, optionOrder, timeLeft, type ExamPrep, type QuizAttempt, type QuizSession, type WritingDraft } from '../lib/examState'
import { LAW, ENGLISH, BY_ID, bank, QUESTIONS } from '../content/exam'
import { SOURCES, NOTICES, REVIEW_DATE } from '../content/exam/sources'
import { ENGLISH_TOPICS } from '../content/exam/english'
import { WRITING, INTERVIEW, type WritingTask } from '../content/exam/writing'
import type { Question, Subject } from '../content/exam/types'
import '../styles/exam.css'

const EMPTY=emptyExam()
const BASE='/on-thi'
const SUBJECT_LABEL:Record<Subject,string>={law:'Kiến thức chung',english:'Tiếng Anh'}
const TOPICS=[...SOURCES.filter(x=>x.status==='bank').map(x=>({id:x.id,name:x.name})),...ENGLISH_TOPICS]
const topicName=(id:string)=>TOPICS.find(x=>x.id===id)?.name??id
const pct=(a:number,b:number)=>b?Math.round(a/b*100):0
const formatDate=(n:number)=>new Date(n).toLocaleDateString('vi-VN')
function useClock(){const [now,setNow]=useState(Date.now);useEffect(()=>{const t=window.setInterval(()=>setNow(Date.now()),500);return()=>window.clearInterval(t)},[]);return now}
function Meter({value}:{value:number}){return <div className="exam-meter" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span style={{width:`${value}%`}}/></div>}
function SourceLink({q}:{q:Question}){
 const s=SOURCES.find(x=>x.id===q.topic)
 if(!s)return null
 return <div className="exam-source-ref"><Icon name="external"/><span><a href={s.url} target="_blank" rel="noreferrer">{s.name} · {q.reference}</a>{s.detailUrl&&<span> · <a href={s.detailUrl} target="_blank" rel="noreferrer">Hướng dẫn chính thức</a></span>}</span></div>
}
function Feedback({q,selected}:{q:Question;selected:number|undefined}){return <div className={`exam-feedback ${selected===q.answer?'good':'bad'}`} role="status"><b>{selected===q.answer?'Chính xác':selected===undefined?'Chưa trả lời':'Chưa đúng'} — {q.options[q.answer]}</b><p>{q.explanation}</p><SourceLink q={q}/></div>}
function BookmarkButton({id,saved}:{id:string;saved:boolean}){return <button className={`btn exam-bookmark ${saved?'selected':''}`} aria-label={saved?'Bỏ lưu câu hỏi':'Lưu câu hỏi'} aria-pressed={saved} onClick={()=>examActions.toggleSaved(id)}><Icon name={saved?'bookmarkFill':'bookmark'}/><span>{saved?'Đã lưu':'Lưu'}</span></button>}
function Header({title,description}:{title:string;description?:string}){return <header className="exam-heading"><div><span className="eyebrow">SanSan · Thư viện ôn thi</span><h1>{title}</h1>{description&&<p className="muted">{description}</p>}</div></header>}
function Tabs(){return <nav className="exam-tabs" aria-label="Khu vực ôn thi">{[
 ['', 'Tổng quan'], ['/kien-thuc','Kiến thức chung'], ['/tieng-anh','Tiếng Anh'], ['/thi-viet','Thi viết'], ['/on-lai','Ôn lại'], ['/nguon','Nguồn'],
 ].map(([path,label])=><NavLink key={path} to={BASE+path} end={path===''}>{label}</NavLink>)}</nav>}
function Dashboard({prep,onStart}:{prep:ExamPrep;onStart:(subject:Subject,mode:'practice'|'exam',pool:Question[],title:string,size:number)=>void}){
 const seen=QUESTIONS.filter(q=>prep.progress[q.id]).length
 const wrong=QUESTIONS.filter(q=>prep.progress[q.id]?.lastCorrect===false).length
 const good=QUESTIONS.filter(q=>prep.progress[q.id]?.lastCorrect).length
 const modes:{subject:Subject;title:string;subtitle:string;icon:IconName;path:string;count:number}[]=[
  {subject:'law',title:'Kiến thức chung',subtitle:'Luật viên chức, tuyển dụng, vị trí việc làm, pháp luật báo chí và VOV.',icon:'notebook',path:'/kien-thuc',count:LAW.length},
  {subject:'english',title:'Tiếng Anh',subtitle:'Grammar, vocabulary, đọc hiểu và điền từ. Giải thích bằng tiếng Việt.',icon:'note',path:'/tieng-anh',count:ENGLISH.length},
 ]
 return <>
  <section className="exam-hero">
   <div className="exam-hero-copy"><span className="exam-kicker">VOV · VTC News 2026</span><h1>Chinh phục kỳ thi viên chức.</h1><p>Luyện theo văn bản gốc, làm đề có thời gian, rèn kỹ năng viết tin và biên tập mỗi ngày.</p><div className="row">
    {prep.active?<Link to={BASE+'/luyen'} className="btn exam-hero-button">Tiếp tục bài <Icon name="arrowRight"/></Link>:<button className="btn exam-hero-button" onClick={()=>onStart('law','practice',LAW,'Luyện nhanh kiến thức chung',10)}>Bắt đầu 10 câu <Icon name="arrowRight"/></button>}
    <Link className="btn exam-hero-secondary" to={BASE+'/nguon'}>Xem nguồn</Link>
   </div></div>
   <div className="exam-hero-stats"><span>Tiến độ câu hỏi</span><strong>{seen}<small> / {QUESTIONS.length}</small></strong><Meter value={pct(seen,QUESTIONS.length)}/><div className="exam-mini-grid"><div><b>{good}</b><span>Đúng gần nhất</span></div><div><b>{wrong}</b><span>Cần luyện lại</span></div></div></div>
  </section>
  <section className="exam-section"><div className="exam-section-title"><h2>Lộ trình ôn thi</h2><span className="small muted">Hai vòng · ba nhóm học liệu</span></div>
   <div className="exam-subject-grid">
    {modes.map(m=>{const all=bank(m.subject);const learned=all.filter(q=>prep.progress[q.id]).length;return <article key={m.subject} className="exam-card">
     <div className="exam-card-top"><span className="exam-icon"><Icon name={m.icon}/></span><span className="exam-label">Vòng 1</span></div><h3>{m.title}</h3><p>{m.subtitle}</p>
     <div className="exam-count"><b>{m.count}</b> câu hiện có <span>{learned}/{m.count} đã làm</span></div><Meter value={pct(learned,m.count)}/>
     <div className="exam-card-actions"><Link to={BASE+m.path} className="btn btn-primary">Học theo chủ đề</Link><button className="btn" onClick={()=>onStart(m.subject,'exam',all,`Thi thử ${m.title}`,60)}>Thi thử 60 phút</button></div>
    </article>})}
    <article className="exam-card"><div className="exam-card-top"><span className="exam-icon"><Icon name="practice"/></span><span className="exam-label">Vòng 2</span></div><h3>Thi viết nghiệp vụ</h3><p>Viết tin, biên tập, phỏng vấn, xử lý tình huống báo chí và mô phỏng bài viết 180 phút.</p><div className="exam-count"><b>{WRITING.length}</b> đề thực hành <span>{WRITING.filter(w=>prep.writing[w.id]?.submittedAt).length}/{WRITING.length} đã nộp</span></div><Meter value={pct(WRITING.filter(w=>prep.writing[w.id]?.submittedAt).length,WRITING.length)}/><div className="exam-card-actions"><Link to={BASE+'/thi-viet'} className="btn btn-primary">Luyện viết</Link><Link to={BASE+'/thi-viet/W06'} className="btn">Đề tổng hợp</Link></div></article>
   </div>
  </section>
  <section className="exam-section exam-two"><article className="exam-card"><h2>Cấu trúc kỳ thi</h2><div className="exam-structure"><div><b>Vòng 1</b><span>Kiến thức chung: 60 câu / 60 phút. Tiếng Anh: 60 câu / 60 phút theo thông báo VOV/VTC News; từng phần đạt từ 50% nếu phải thi.</span></div><div><b>Vòng 2</b><span>Nghiệp vụ theo vị trí; thực hành hoặc viết kết hợp phỏng vấn. Nếu thi kết hợp, viết 70%, phỏng vấn 30%; từng bài từ 50 điểm.</span></div></div><p className="small muted">Đây là mô phỏng luyện tập, không phải đề thi chính thức. Hãy đọc thông báo đơn vị để xác nhận hình thức, miễn ngoại ngữ và thời gian.</p>{NOTICES.map(n=><div key={n.url}><a href={n.url} target="_blank" rel="noreferrer">{n.name} <Icon name="external"/></a></div>)}</article>
   <article className="exam-card"><h2>Ôn thông minh</h2><p className="muted">Tập trung những câu bạn sai lần gần nhất và câu đã lưu. Kết quả được lưu thật trên thiết bị.</p><div className="exam-review-count"><div><strong>{wrong}</strong><span>Câu cần ôn</span></div><div><strong>{prep.saved.filter(id=>BY_ID.has(id)).length}</strong><span>Câu đã lưu</span></div></div><Link className="btn btn-primary" to={BASE+'/on-lai'}>Mở sổ ôn lại <Icon name="arrowRight"/></Link>{prep.attempts[0]&&<p className="small muted">Lần gần nhất: {prep.attempts[0].correct}/{prep.attempts[0].questionIds.length} · {formatDate(prep.attempts[0].completedAt)}</p>}</article>
  </section>
  <div className="exam-note"><Icon name="info"/><span>Học liệu được biên soạn riêng từ các nguồn đã đọc, đối chiếu ngày {REVIEW_DATE}. Không sao chép gói đề thương mại. Một số văn bản chỉ mới có đường dẫn đọc thêm, chưa có đề.</span></div>
 </>
}
function SubjectPage({subject,prep,onStart}:{subject:Subject;prep:ExamPrep;onStart:(subject:Subject,mode:'practice'|'exam',pool:Question[],title:string,size:number)=>void}){
 const list=bank(subject)
 const [expanded,setExpanded]=useState<string|null>(null)
 const isLaw=subject==='law'
 const topics=isLaw?SOURCES.filter(s=>s.status==='bank').map(s=>({id:s.id,name:s.name,desc:s.focus,url:s.url})):ENGLISH_TOPICS.map(t=>({...t,desc:({grammar:'Thì, câu điều kiện, bị động, mệnh đề quan hệ và cấu trúc thường gặp.',vocabulary:'Từ vựng hành chính, báo chí và cụm từ trong ngữ cảnh.',reading:'Đọc văn bản ngắn, xác định ý chính, chi tiết và suy luận.',cloze:'Luyện chọn từ đúng theo ngữ pháp và mạch văn.'})[t.id]??'',url:undefined}))
 return <>
  <Header title={SUBJECT_LABEL[subject]} description={isLaw?'Học theo từng văn bản, sau đó luyện câu hỏi có căn cứ và giải thích.':'Luyện tiếng Anh mức tham khảo B1–B2; không khẳng định tương đương đề chính thức.'}/>
  <div className="exam-banner"><div><h2>Thi thử đủ 60 câu</h2><p>60 phút · Không xem đáp án khi đang thi · Mốc luyện đạt 30/60</p></div><button className="btn btn-primary" onClick={()=>onStart(subject,'exam',list,`Thi thử ${SUBJECT_LABEL[subject]}`,60)}>Bắt đầu thi thử <Icon name="arrowRight"/></button></div>
  <div className="exam-section-title"><h2>Học theo chủ đề</h2><button className="btn" onClick={()=>onStart(subject,'practice',list,`Luyện hỗn hợp – ${SUBJECT_LABEL[subject]}`,20)}>Luyện hỗn hợp 20 câu</button></div>
  <div className="exam-topic-list">{topics.map(t=>{
    const questions=list.filter(q=>q.topic===t.id)
    const learned=questions.filter(q=>prep.progress[q.id]).length
    const correct=questions.filter(q=>prep.progress[q.id]?.lastCorrect).length
    return <article className="exam-card exam-topic" key={t.id}>
     <div className="exam-topic-head"><div><h3>{t.name}</h3><p>{t.desc}</p><div className="exam-topic-progress"><Meter value={pct(learned,questions.length)}/><span className="small muted">{learned}/{questions.length} đã làm · {correct} đúng</span></div></div><div className="exam-topic-actions"><button className="btn btn-primary" onClick={()=>onStart(subject,'practice',questions,t.name,questions.length)}>Luyện {questions.length} câu</button><button type="button" className="btn" aria-expanded={expanded===t.id} onClick={()=>setExpanded(expanded===t.id?null:t.id)}>{expanded===t.id?'Thu gọn':'Học nhanh'}</button></div></div>
     {expanded===t.id&&<div className="exam-study"><h4>Điểm cần nhớ</h4><ol>{questions.map(q=><li key={q.id}><b>{q.options[q.answer]}</b><p>{q.explanation}</p>{q.reference&&<span className="small muted">{q.reference}</span>}</li>)}</ol>{t.url&&<a href={t.url} target="_blank" rel="noreferrer">Đọc toàn văn chính thức <Icon name="external"/></a>}</div>}
    </article>
  })}</div>
  {isLaw&&<div className="exam-note"><Icon name="info"/><span>Ngân hàng phiên bản này chưa bao phủ hết các chủ trương, đường lối, thông tư chuyên ngành. <Link to={BASE+'/nguon'}>Đọc danh mục nguồn còn lại.</Link></span></div>}
 </>
}
function QuizPage({prep,session,onDone}:{prep:ExamPrep;session:QuizSession;onDone:(id:string)=>void}){
 const nav=useNavigate();const now=useClock();const remaining=timeLeft(session.deadlineAt,now)
 useEffect(()=>{if(remaining===0)onDone(session.id)},[remaining,session.id,onDone])
 useEffect(()=>{window.scrollTo(0,0)},[session.current,session.id])
 const q=BY_ID.get(session.questionIds[session.current]??'')
 const total=session.questionIds.length
 const count=session.questionIds.filter(id=>session.answers[id]!==undefined).length
 const checked=q?session.checked.includes(q.id):false
 const selected=q?session.answers[q.id]:undefined
 if(!q)return <div className="exam-card"><h2>Không tìm thấy câu hỏi</h2><p>Ngân hàng có thể đã thay đổi. Nộp bài hiện tại để quay lại thư viện.</p><button className="btn btn-primary" onClick={()=>onDone(session.id)}>Nộp bài</button></div>
 const order=optionOrder(session.id,q.id)
 const finish=()=>{if(count===total||window.confirm(`Còn ${total-count} câu chưa chọn. Bạn muốn nộp bài?`))onDone(session.id)}
 return <div className="exam-quiz-layout">
  <div className="exam-quiz-main">
   <div className="exam-quiz-top"><button className="btn btn-ghost" onClick={()=>nav(BASE)}><Icon name="arrowLeft"/> Về thư viện</button><span className="exam-label">{session.mode==='exam'?'Thi thử':'Luyện tập'}</span>{remaining!==null&&<span className={`exam-clock ${remaining<300?'urgent':''}`}><Icon name="clock"/> {formatClock(remaining)}</span>}</div>
   <div className="exam-quiz-title"><h1>{session.title}</h1><span className="muted">Câu {session.current+1}/{total}</span></div><Meter value={pct(count,total)}/>
   <section className="exam-card exam-question" aria-labelledby="q-prompt">
    <div className="exam-card-top"><span className="exam-label">{topicName(q.topic)}</span><BookmarkButton id={q.id} saved={prep.saved.includes(q.id)}/></div>
    {q.passage&&<div className="exam-passage" lang="en"><b>Read the passage</b><p>{q.passage}</p></div>}
    <h2 id="q-prompt" lang={q.subject==='english'?'en':'vi'}>{q.prompt}</h2>
    <div className="exam-options" role="group" aria-label="Chọn đáp án">
     {order.map((actual,i)=>{let state=selected===actual?'picked':'';if(checked)state=actual===q.answer?'correct':selected===actual?'incorrect':'';return <button key={actual} disabled={checked||remaining===0} aria-pressed={selected===actual} className={`exam-option ${state}`} onClick={()=>examActions.choose(q.id,actual)}><span className="exam-letter">{String.fromCharCode(65+i)}</span><span lang={q.subject==='english'?'en':'vi'}>{q.options[actual]}</span>{checked&&actual===q.answer&&<Icon name="check"/>}{checked&&selected===actual&&actual!==q.answer&&<Icon name="x"/>}</button>})}
    </div>
    {checked&&<Feedback q={q} selected={selected}/>}
    <div className="exam-question-controls">
     <button className="btn" disabled={session.current===0} onClick={()=>examActions.goto(session.current-1)}><Icon name="arrowLeft"/> Trước</button>
     {session.mode==='practice'&&!checked?<button className="btn btn-primary" disabled={selected===undefined} onClick={()=>examActions.check(q.id)}>Kiểm tra đáp án</button>:session.current<total-1?<button className="btn btn-primary" onClick={()=>examActions.goto(session.current+1)}>Câu tiếp <Icon name="arrowRight"/></button>:<button className="btn btn-primary" onClick={finish}>Nộp bài</button>}
    </div>
   </section>
   <p className="small muted">{session.mode==='exam'?'Đáp án và giải thích chỉ hiển thị sau khi nộp. Đồng hồ vẫn chạy khi rời trang.':'Chọn đáp án rồi kiểm tra để ghi nhớ. Bạn có thể đánh dấu câu khó và ôn lại sau.'}</p>
  </div>
  <aside className="exam-card exam-question-nav"><h2>{count}/{total} câu đã chọn</h2><div className="exam-number-grid">
   {session.questionIds.map((id,i)=>{const answered=session.answers[id]!==undefined;const done=session.checked.includes(id);const qq=BY_ID.get(id);return <button key={id} aria-label={`Câu ${i+1}${answered?', đã chọn':''}`} aria-current={i===session.current?'step':undefined} className={`exam-number ${answered?'answered':''} ${done?(session.answers[id]===qq?.answer?'correct':'incorrect'):''} ${i===session.current?'current':''}`} onClick={()=>examActions.goto(i)}>{i+1}</button>})}
  </div><div className="exam-number-legend"><span><i/> Chưa chọn</span><span><i className="answered"/> Đã chọn</span></div><button className="btn btn-primary" onClick={finish}>Nộp bài</button><p className="small muted">Về thư viện sẽ giữ lại bài đang làm.</p></aside>
 </div>
}
function ResultPage({attempt,prep,onStart}:{attempt:QuizAttempt;prep:ExamPrep;onStart:(subject:Subject,mode:'practice'|'exam',pool:Question[],title:string,size:number)=>void}){
 const [filter,setFilter]=useState<'wrong'|'all'|'correct'>('wrong')
 const wrong=attempt.questionIds.map(id=>BY_ID.get(id)).filter((q):q is Question=>!!q&&attempt.answers[q.id]!==q.answer)
 const total=attempt.questionIds.length
 const percentage=pct(attempt.correct,total)
 const list=attempt.questionIds.map(id=>BY_ID.get(id)).filter((q):q is Question=>!!q).filter(q=>filter==='all'||(filter==='wrong'?attempt.answers[q.id]!==q.answer:attempt.answers[q.id]===q.answer))
 return <>
  <Header title="Kết quả luyện tập" description={attempt.title}/>
  <section className="exam-result exam-card"><div className="exam-result-ring" style={{background:`conic-gradient(var(--accent) ${percentage}%, var(--surface-3) 0)`}}><div><strong>{attempt.correct}/{total}</strong><span>{percentage}% đúng</span></div></div><div><span className="exam-label">{attempt.mode==='exam'?(attempt.correct>=30?'Đạt mốc luyện vòng 1':'Chưa đạt mốc luyện vòng 1'):'Đã hoàn thành'}</span><h2>{wrong.length?'Cùng củng cố phần còn sai.':'Bạn đã trả lời đúng tất cả câu.'}</h2><p className="muted">{attempt.mode==='exam'?'Mốc 30/60 chỉ là điều kiện tham dự vòng 2 đối với từng phần, không phải điểm trúng tuyển.':'Đáp án và căn cứ đã sẵn sàng để ôn lại.'}</p><div className="row">{wrong.length>0&&<button className="btn btn-primary" onClick={()=>onStart(attempt.subject,'practice',wrong,'Ôn lại câu sai',wrong.length)}>Luyện lại {wrong.length} câu</button>}<Link className="btn" to={BASE}>Về tổng quan</Link></div></div></section>
  <div className="exam-section-title"><h2>Xem lại đáp án</h2><div className="exam-segments">{(['wrong','all','correct'] as const).map(k=><button key={k} className={filter===k?'active':''} onClick={()=>setFilter(k)}>{k==='wrong'?'Câu sai':k==='correct'?'Câu đúng':'Tất cả'}</button>)}</div></div>
  {!list.length?<p className="exam-card muted">Không có câu nào trong bộ lọc này.</p>:<div className="exam-topic-list">{list.map(q=><article key={q.id} className="exam-card"><div className="exam-card-top"><span className="small muted">{topicName(q.topic)}</span><BookmarkButton id={q.id} saved={prep.saved.includes(q.id)}/></div>{q.passage&&<details className="exam-passage"><summary>Đoạn đọc</summary><p>{q.passage}</p></details>}<h3>{q.prompt}</h3><p className="small muted">Bạn chọn: {attempt.answers[q.id]===undefined?'Chưa trả lời':q.options[attempt.answers[q.id]!]}</p><Feedback q={q} selected={attempt.answers[q.id]}/></article>)}</div>}
 </>
}
function ReviewPage({prep,onStart}:{prep:ExamPrep;onStart:(subject:Subject,mode:'practice'|'exam',pool:Question[],title:string,size:number)=>void}){
 const [kind,setKind]=useState<'wrong'|'saved'>('wrong')
 const [subject,setSubject]=useState<Subject>('law')
 const list=bank(subject).filter(q=>kind==='wrong'?prep.progress[q.id]?.lastCorrect===false:prep.saved.includes(q.id))
 return <><Header title="Sổ ôn lại" description="Những câu bạn trả lời sai lần gần nhất hoặc chủ động lưu."/><div className="exam-banner"><div className="exam-segments"><button className={kind==='wrong'?'active':''} onClick={()=>setKind('wrong')}>Câu sai</button><button className={kind==='saved'?'active':''} onClick={()=>setKind('saved')}>Đã lưu</button></div><div className="exam-segments">{(['law','english'] as const).map(s=><button key={s} className={subject===s?'active':''} onClick={()=>setSubject(s)}>{SUBJECT_LABEL[s]}</button>)}</div><button className="btn btn-primary" disabled={!list.length} onClick={()=>onStart(subject,'practice',list,kind==='wrong'?'Ôn câu sai':'Ôn câu đã lưu',list.length)}>Luyện {list.length} câu</button></div>
 <div className="exam-topic-list">{list.length?list.map(q=><div key={q.id} className="exam-card"><div className="exam-card-top"><span className="small muted">{topicName(q.topic)}</span><BookmarkButton id={q.id} saved={prep.saved.includes(q.id)}/></div><h3>{q.prompt}</h3>{q.passage&&<details><summary>Đoạn đọc</summary><p>{q.passage}</p></details>}<details><summary>Xem giải thích</summary><Feedback q={q} selected={q.answer}/></details></div>):<div className="exam-card muted">Chưa có câu hỏi trong mục này. Luyện tập để tạo dữ liệu ôn riêng của bạn.</div>}</div>
 <section className="exam-section"><h2>Lịch sử bài làm</h2>{prep.attempts.length?prep.attempts.map(a=><Link className="exam-history" key={a.id} to={BASE+'/ket-qua/'+a.id}><div><b>{a.title}</b><span className="small muted">{formatDate(a.completedAt)} · {a.mode==='exam'?'Thi thử':'Luyện tập'}</span></div><strong>{a.correct}/{a.questionIds.length}</strong><Icon name="arrowRight"/></Link>):<p className="muted">Chưa có bài hoàn thành.</p>}</section></>
}
function WritingHome({prep}:{prep:ExamPrep}){return <><Header title="Thi viết nghiệp vụ" description="Luyện cho biên tập viên/phóng viên, có đề giả định, đồng hồ, bản nháp, bài mẫu và tiêu chí tự chấm."/><div className="exam-banner"><div><h2>Đề mô phỏng tổng hợp 180 phút</h2><p>Viết tin · xác minh · xử lý tình huống · kịch bản phát thanh</p></div><Link to={BASE+'/thi-viet/W06'} className="btn btn-primary">{prep.writing.W06?'Mở bài thi':'Bắt đầu đề tổng hợp'} <Icon name="arrowRight"/></Link></div><div className="exam-subject-grid">{WRITING.map(t=><article key={t.id} className="exam-card"><div className="exam-card-top"><span className="exam-label">{t.format}</span><span className="small muted"><Icon name="clock"/> {t.minutes}p</span></div><h3>{t.title}</h3><p>{t.instructions[0]}</p><Link className="btn btn-primary" to={BASE+'/thi-viet/'+t.id}>{prep.writing[t.id]?.submittedAt?'Xem bài đã nộp':prep.writing[t.id]?'Tiếp tục bài':'Làm bài'}</Link></article>)}</div><section className="exam-section"><h2>Luyện phỏng vấn bổ trợ</h2><p className="muted">Gợi ý luyện cho phần phỏng vấn khi kỳ thi tổ chức hình thức kết hợp. Trả lời thành tiếng trong 2–3 phút, rồi mở gợi ý.</p>{INTERVIEW.map(x=><details className="exam-card exam-interview" key={x.prompt}><summary>{x.prompt}</summary><p>{x.hint}</p></details>)}</section><div className="exam-note"><Icon name="info"/><span>Đề và dàn ý do SanSan biên soạn, không phải đề Hội đồng tuyển dụng. Điểm viết do bạn tự chấm theo rubric; không có AI chấm tự động.</span></div></>}
function WritingPage({task,draft}:{task:WritingTask;draft:WritingDraft|undefined}){
 const now=useClock();const remaining=draft?timeLeft(draft.deadlineAt,now):null;const submitted=!!draft?.submittedAt
 useEffect(()=>{if(draft&&!submitted&&remaining===0)examActions.submitWriting(task.id)},[draft,submitted,remaining,task.id])
 const wordCount=draft?.text.trim()?draft.text.trim().split(/\s+/).length:0
 const scored=task.criteria.reduce((sum,c,i)=>sum+Math.max(0,Math.min(c.points,draft?.selfScores[String(i)]??0)),0)
 return <><Link className="btn btn-ghost" to={BASE+'/thi-viet'}><Icon name="arrowLeft"/> Danh sách đề</Link><Header title={task.title} description={`${task.format} · ${task.minutes} phút · Tự chấm trên thang 100`}/>
 <div className="exam-writing-layout"><div className="exam-card exam-writing-prompt"><h2>Đề bài</h2><p>{task.scenario}</p><h3>Yêu cầu</h3><ol>{task.instructions.map(i=><li key={i}>{i}</li>)}</ol><h3>Tiêu chí chấm</h3>{task.criteria.map(c=><div className="exam-criterion-mini" key={c.label}><span>{c.label}</span><b>{c.points}đ</b></div>)}</div><div className="exam-card exam-writing-editor">
  <div className="exam-section-title"><h2>Bài làm của bạn</h2>{draft&&!submitted&&remaining!==null&&<span className={`exam-clock ${remaining<300?'urgent':''}`}><Icon name="clock"/> {formatClock(remaining)}</span>}</div>
  {!draft?<><p className="muted">Khi bắt đầu, đồng hồ đếm thời gian và bản nháp được tự lưu. Bài mẫu chỉ mở sau khi nộp.</p><button className="btn btn-primary" onClick={()=>examActions.startWriting(task.id)}>Bắt đầu {task.minutes} phút</button></>:<>
   <textarea aria-label="Nội dung bài viết" className="exam-editor" value={draft.text} readOnly={submitted} placeholder="Viết bài tại đây…" onChange={e=>examActions.write(task.id,e.target.value)}/><div className="exam-section-title"><span className="small muted">{wordCount} từ gần đúng · {submitted?'Đã nộp':'Tự lưu trên thiết bị'}</span>{!submitted?<button className="btn btn-primary" onClick={()=>{if(window.confirm('Nộp bài và khóa bản nháp để tự chấm?'))examActions.submitWriting(task.id)}}>Nộp bài</button>:<button className="btn" onClick={()=>{if(window.confirm('Làm lại sẽ thay thế bản viết và điểm tự chấm hiện tại của đề này. Tiếp tục?'))examActions.startWriting(task.id)}}>Làm lại đề</button>}</div>
  </>}
 </div></div>
 {submitted&&draft&&<section className="exam-section exam-card"><div className="exam-section-title"><h2>Tự đánh giá bài viết</h2><strong className="exam-score">{scored}/100</strong></div><p className="muted">Đọc bài của bạn, đối chiếu từng tiêu chí và nhập điểm thực tế. Đây không phải điểm chấm của giám khảo.</p>{task.criteria.map((c,i)=><div className="exam-rubric" key={c.label}><div><b>{c.label}</b><p className="small muted">{c.guidance}</p></div><label><span className="small muted">Điểm / {c.points}</span><input type="number" min={0} max={c.points} step={1} value={draft.selfScores[String(i)]??0} onChange={e=>examActions.selfScore(task.id,i,Number(e.target.value)||0)}/></label></div>)}{draft.revealed?<div className="exam-sample"><h3>Dàn ý / bài mẫu tham khảo</h3><p>{task.sample}</p><h4>Lưu ý</h4><ul>{task.tips.map(t=><li key={t}>{t}</li>)}</ul></div>:<button className="btn" onClick={()=>examActions.revealWriting(task.id)}>Mở bài mẫu để đối chiếu</button>}</section>}
 </>
}
function SourcesPage(){return <><Header title="Văn bản và nguồn học" description={`Đối chiếu lần biên soạn này: ${REVIEW_DATE}. Nguồn chính thức; không tự động cập nhật thay đổi pháp luật.`}/><div className="exam-note"><Icon name="info"/><span>Nhãn “Có câu hỏi” nghĩa là một số nội dung đã được đối chiếu với văn bản hoặc hướng dẫn chính thức, không có nghĩa đã bao phủ toàn bộ văn bản. “Đọc thêm” chỉ là tài liệu định hướng chưa biên soạn đề.</span></div><div className="exam-topic-list">{SOURCES.map(s=><article key={s.id} className="exam-card exam-source"><div><span className="eyebrow">{s.topic}</span><h3>{s.name}</h3><p>{s.focus}</p><a href={s.url} target="_blank" rel="noreferrer">Văn bản / trang chính thức <Icon name="external"/></a>{s.detailUrl&&<div><a href={s.detailUrl} target="_blank" rel="noreferrer">Giải thích chính thức <Icon name="external"/></a></div>}</div><span className={`exam-badge ${s.status==='bank'?'ready':''}`}>{s.status==='bank'?`${LAW.filter(q=>q.topic===s.id).length} câu hỏi`:'Đọc thêm'}</span></article>)}</div><section className="exam-section exam-card"><h2>Thông báo tuyển dụng</h2>{NOTICES.map(n=><p key={n.url}><a href={n.url} target="_blank" rel="noreferrer">{n.name} <Icon name="external"/></a></p>)}<p className="small muted">Đối chiếu điều kiện và đề cương Hội đồng khi có thông báo bổ sung. Ngân hàng không phải danh mục ôn tập chính thức của VOV hoặc VTC News.</p></section></>}
export function ExamPrepPage(){
 useDocumentTitle('Ôn thi viên chức')
 const data=useData(d=>d.examPrep)??EMPTY
 const nav=useNavigate()
 const loc=useLocation()
 const path=loc.pathname.slice(BASE.length).replace(/\/$/,'')
 const writingId=path.startsWith('/thi-viet/')?path.split('/')[2]:undefined
 const resultId=path.startsWith('/ket-qua/')?path.split('/')[2]:undefined
 const task=WRITING.find(t=>t.id===writingId)
 const attempt=useMemo(()=>data.attempts.find(a=>a.id===resultId),[data.attempts,resultId])
 const start=(subject:Subject,mode:'practice'|'exam',pool:Question[],title:string,size:number)=>{
  if(data.active&&!window.confirm('Bạn có bài trắc nghiệm đang làm. Bắt đầu bài mới sẽ thay thế bài đó; câu luyện đã kiểm tra vẫn được lưu. Tiếp tục?'))return
  if(examActions.start(subject,title,mode,pool,size))nav(BASE+'/luyen')
 }
 const done=(id:string)=>{if(examActions.finish(id)){void store.flush().then(()=>nav(BASE+'/ket-qua/'+id,{replace:true}))}}
 return <div className="content exam-page">
  {path!=='/luyen'&&<Tabs/>}
  {path===''?<Dashboard prep={data} onStart={start}/>:path==='/kien-thuc'?<SubjectPage key="law" subject="law" prep={data} onStart={start}/>:path==='/tieng-anh'?<SubjectPage key="english" subject="english" prep={data} onStart={start}/>:path==='/thi-viet'?<WritingHome prep={data}/>:task?<WritingPage key={task.id} task={task} draft={data.writing[task.id]}/>:path==='/nguon'?<SourcesPage/>:path==='/on-lai'?<ReviewPage prep={data} onStart={start}/>:path==='/luyen'&&data.active?<QuizPage prep={data} session={data.active} onDone={done}/>:path==='/luyen'&&data.attempts[0]?<div className="exam-card"><h2>Đang lưu kết quả…</h2><Link className="btn" to={BASE+'/ket-qua/'+data.attempts[0].id}>Xem bài gần nhất</Link></div>:attempt?<ResultPage key={attempt.id} attempt={attempt} prep={data} onStart={start}/>:<div className="exam-card"><h2>Không có bài làm này</h2><Link to={BASE} className="btn btn-primary">Về tổng quan</Link></div>}
 </div>
}
