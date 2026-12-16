import { store } from './store'
import { BY_ID } from '../content/exam'
import { emptyExam, recordAnswer, shuffled, type ExamPrep, type QuizAttempt, type SessionKind, type InterviewSession } from './examState'
import type { Question, Subject } from '../content/exam/types'
import { WRITING, INTERVIEW } from './../content/exam/round2'
import { formById } from '../content/exam/forms'

const edit = (fn:(prep:ExamPrep)=>void) => store.update(d=>fn(d.examPrep??=emptyExam()))
const MOCK_MINUTES = 60

function finishInto(p:ExamPrep, submittedBy:'user'|'timeout', now:number):QuizAttempt|null {
 const s=p.active; if(!s) return null
 let correct=0
 for(const id of s.questionIds){const q=BY_ID.get(id);if(!q)continue
  const ok=s.answers[id]===q.answer
  if(ok)correct++
  // Câu bỏ trống trong đề thi thử không tính là "đã luyện" để không làm sai thống kê ôn tập.
  if(!s.checked.includes(id) && s.answers[id]!==undefined) recordAnswer(p,id,ok,now)
 }
 const result:QuizAttempt={id:s.id,subject:s.subject,mode:s.mode,title:s.title,questionIds:s.questionIds,answers:s.answers,correct,completedAt:now,kind:s.kind,formId:s.formId,startedAt:s.startedAt,submittedBy,round1Id:s.round1Id}
 p.attempts=[result,...p.attempts.filter(a=>a.id!==s.id)].slice(0,100)
 p.active=null
 return result
}

export const examActions = {
 /** Bắt đầu phiên. Thi thử chỉ bắt đầu khi đủ 60 câu VERIFIED; câu/phương án được chụp cố định trong phiên. */
 start(subject:Subject, title:string, kind:SessionKind, pool:readonly Question[], size:number, extra:{formId?:string; round1Id?:string; keepOrder?:boolean}={}) {
  const now=Date.now()
  const usable=pool.filter(q=>q.status==='VERIFIED')
  const questions=extra.keepOrder?usable.slice(0,size):shuffled(usable).slice(0,size)
  const timed = kind==='mock' || kind==='random'
  if(!questions.length || (timed && questions.length!==60)) return false
  edit(p=>{p.active={id:crypto.randomUUID(),subject,title,mode:timed?'exam':'practice',kind,formId:extra.formId,round1Id:extra.round1Id,flagged:[],questionIds:questions.map(q=>q.id),answers:{},checked:[],startedAt:now,deadlineAt:timed?now+MOCK_MINUTES*60_000:null,current:0}})
  void store.flush()
  return true
 },
 startForm(formId:string, round1Id?:string) {
  const form=formById(formId); if(!form) return false
  const qs=form.questionIds.map(id=>BY_ID.get(id)).filter((q):q is Question=>!!q)
  if(qs.length!==form.questionIds.length) return false
  return examActions.start(form.subject, `Đề ${form.id}`, 'mock', qs, 60, {formId, round1Id, keepOrder:true})
 },
 /** Bỏ phiên luyện tập đang dở (không áp dụng cho bài thi thử — bài thi phải nộp). */
 abandon(expectedId:string) { edit(p=>{if(p.active?.id===expectedId && p.active.mode==='practice') p.active=null}); void store.flush() },
 goto(index:number) { edit(p=>{if(p.active) p.active.current=Math.min(p.active.questionIds.length-1,Math.max(0,index))}) },
 choose(id:string, answer:number) {
  edit(p=>{const s=p.active;if(s&&s.questionIds.includes(id)&&!s.checked.includes(id)&&(s.deadlineAt===null||Date.now()<s.deadlineAt))s.answers[id]=answer})
  void store.flush()
 },
 clear(id:string) { edit(p=>{const s=p.active;if(s&&s.mode==='exam'&&(s.deadlineAt===null||Date.now()<s.deadlineAt)) delete s.answers[id]}); void store.flush() },
 toggleFlag(id:string) { edit(p=>{const s=p.active;if(!s||!s.questionIds.includes(id))return;const f=s.flagged??[];s.flagged=f.includes(id)?f.filter(x=>x!==id):[...f,id]}) },
 check(id:string) {edit(p=>{const s=p.active;const q=BY_ID.get(id);if(!s||!q||s.mode!=='practice'||!s.questionIds.includes(id)||s.checked.includes(id)||s.answers[id]===undefined)return;s.checked.push(id);recordAnswer(p,id,s.answers[id]===q.answer,Date.now())});void store.flush()},
 /** Nộp bài — idempotent theo id phiên: gọi hai lần (hai tab, hết giờ + bấm nộp) chỉ tạo một kết quả. */
 finish(expectedId:string, submittedBy:'user'|'timeout'='user'):QuizAttempt|null {
  let result:QuizAttempt|null=null
  edit(p=>{ if(p.active?.id===expectedId) result=finishInto(p,submittedBy,Date.now()) })
  void store.flush()
  return result
 },
 /** Khi mở app: bài thi đã quá hạn tuyệt đối thì tự nộp một lần với các đáp án đã lưu. */
 finishExpired(now=Date.now()):QuizAttempt|null {
  const s=store.get().examPrep?.active
  if(!s||s.deadlineAt===null||now<s.deadlineAt) return null
  return examActions.finish(s.id,'timeout')
 },
 toggleSaved(id:string) {edit(p=>{p.saved=p.saved.includes(id)?p.saved.filter(x=>x!==id):[...p.saved,id]});void store.flush()},
 setProfile(id:string, patch:{englishExempt?:boolean|null; examDate?:string|null}={}) {
  edit(p=>{const prev=p.profile;p.profile={id,englishExempt:patch.englishExempt!==undefined?patch.englishExempt:(prev?.id===id?prev.englishExempt:null),examDate:patch.examDate!==undefined?patch.examDate:(prev?.examDate??null),updatedAt:Date.now()}})
  void store.flush()
 },
 startWriting(id:string) {const task=WRITING.find(x=>x.id===id);if(!task)return;edit(p=>{if(p.writing[id]&&!p.writing[id].submittedAt)return;const now=Date.now();p.writing[id]={text:'',startedAt:now,deadlineAt:now+task.minutes*60_000,submittedAt:null,selfScores:{},revealed:false}});void store.flush()},
 resetWriting(id:string) {edit(p=>{delete p.writing[id]});void store.flush()},
 write(id:string,text:string) {edit(p=>{const d=p.writing[id];if(d&&!d.submittedAt&&Date.now()<d.deadlineAt)d.text=text})},
 submitWriting(id:string) {edit(p=>{const d=p.writing[id];if(d&&!d.submittedAt)d.submittedAt=Math.min(Date.now(),d.deadlineAt)});void store.flush()},
 revealWriting(id:string) {edit(p=>{const d=p.writing[id];if(d?.submittedAt)d.revealed=true})},
 selfScore(id:string,n:number,score:number) {const max=WRITING.find(x=>x.id===id)?.criteria[n]?.points??0;edit(p=>{const d=p.writing[id];if(d?.submittedAt)d.selfScores[String(n)]=Math.max(0,Math.min(max,Math.round(score)))})},
 /** Phỏng vấn mô phỏng: 15 phút chuẩn bị, 30 phút trả lời (theo thông báo). */
 startInterview(questionIds:string[]):string|null {
  const ids=questionIds.filter(id=>INTERVIEW.some(q=>q.id===id)); if(!ids.length) return null
  const id=crypto.randomUUID()
  edit(p=>{const list=p.interviews??=[];list.unshift({id,questionIds:ids,answers:{},prepStartedAt:Date.now(),startedAt:null,deadlineAt:null,submittedAt:null,selfScores:{}});p.interviews=list.slice(0,30)})
  void store.flush(); return id
 },
 beginInterviewAnswers(id:string) {edit(p=>{const s=p.interviews?.find(x=>x.id===id);if(s&&!s.startedAt){const now=Date.now();s.startedAt=now;s.deadlineAt=now+30*60_000}});void store.flush()},
 answerInterview(id:string,qid:string,text:string) {edit(p=>{const s=p.interviews?.find(x=>x.id===id);if(s&&!s.submittedAt)s.answers[qid]=text})},
 submitInterview(id:string) {edit(p=>{const s=p.interviews?.find(x=>x.id===id);if(s&&!s.submittedAt)s.submittedAt=Date.now()});void store.flush()},
 scoreInterview(id:string,n:number,score:number,max:number) {edit(p=>{const s=p.interviews?.find(x=>x.id===id);if(s?.submittedAt)s.selfScores[String(n)]=Math.max(0,Math.min(max,Math.round(score)))})},
 deleteInterview(id:string) {edit(p=>{p.interviews=(p.interviews??[]).filter(x=>x.id!==id)});void store.flush()},
 setRound2(patch:Partial<{writing:number|null;interview:number|null;practical:number|null}>) {edit(p=>{p.round2={writing:null,interview:null,practical:null,...p.round2,...patch}})},
}
export type { InterviewSession }
