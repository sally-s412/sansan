import { store } from './store'
import { BY_ID } from '../content/exam'
import { emptyExam, recordAnswer, shuffled, type ExamPrep, type QuizSession, type QuizAttempt } from './examState'
import type { Question, Subject } from '../content/exam/types'
import { WRITING } from '../content/exam/writing'
const edit = (fn:(prep:ExamPrep)=>void) => store.update(d=>fn(d.examPrep??=emptyExam()))
export const examActions = {
 start(subject:Subject, title:string, mode:QuizSession['mode'], pool:Question[], size:number) {
   const now=Date.now()
   // Practice from a topic also randomizes question order. Actual exam only starts with a full bank.
   const questions=shuffled(pool).slice(0,size)
   if(!questions.length || (mode==='exam' && questions.length!==60)) return false
   edit(p=>{p.active={id:crypto.randomUUID(),subject,title,mode,questionIds:questions.map(q=>q.id),answers:{},checked:[],startedAt:now,deadlineAt:mode==='exam'?now+60*60_000:null,current:0}})
   void store.flush()
   return true
 },
 goto(index:number) { edit(p=>{if(p.active) p.active.current=Math.min(p.active.questionIds.length-1,Math.max(0,index))}) },
 choose(id:string, answer:number) {edit(p=>{const s=p.active;if(s&&s.questionIds.includes(id)&&!s.checked.includes(id)&&(s.deadlineAt===null||Date.now()<s.deadlineAt))s.answers[id]=answer})},
 check(id:string) {edit(p=>{const s=p.active;const q=BY_ID.get(id);if(!s||!q||s.mode!=='practice'||!s.questionIds.includes(id)||s.checked.includes(id)||s.answers[id]===undefined)return;s.checked.push(id);recordAnswer(p,id,s.answers[id]===q.answer,Date.now())});void store.flush()},
 finish(expectedId:string):QuizAttempt|null {
   let result:QuizAttempt|null=null
   edit(p=>{
     const s=p.active
     if(!s||s.id!==expectedId)return
     const now=Date.now()
     let correct=0
     for(const id of s.questionIds){const q=BY_ID.get(id);if(!q)continue
       const ok=s.answers[id]===q.answer
       if(ok)correct++
       if(!s.checked.includes(id)) recordAnswer(p,id,ok,now)
     }
     result={id:s.id,subject:s.subject,mode:s.mode,title:s.title,questionIds:s.questionIds,answers:s.answers,correct,completedAt:now}
     p.attempts.unshift(result);p.attempts=p.attempts.slice(0,100);p.active=null
   })
   return result
 },
 toggleSaved(id:string) {edit(p=>{p.saved=p.saved.includes(id)?p.saved.filter(x=>x!==id):[...p.saved,id]});void store.flush()},
 startWriting(id:string) {const task=WRITING.find(x=>x.id===id);if(!task)return;edit(p=>{const now=Date.now();p.writing[id]={text:'',startedAt:now,deadlineAt:now+task.minutes*60_000,submittedAt:null,selfScores:{},revealed:false}});void store.flush()},
 write(id:string,text:string) {edit(p=>{const d=p.writing[id];if(d&&!d.submittedAt&&Date.now()<d.deadlineAt)d.text=text})},
 submitWriting(id:string) {edit(p=>{const d=p.writing[id];if(d&&!d.submittedAt)d.submittedAt=Date.now()});void store.flush()},
 revealWriting(id:string) {edit(p=>{const d=p.writing[id];if(d?.submittedAt)d.revealed=true})},
 selfScore(id:string,n:number,score:number) {const max=WRITING.find(x=>x.id===id)?.criteria[n]?.points??0;edit(p=>{const d=p.writing[id];if(d?.submittedAt)d.selfScores[String(n)]=Math.max(0,Math.min(max,Math.round(score)))})},
}
