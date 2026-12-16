import type { Subject } from '../content/exam/types'
export type QuizSession = { id:string; subject:Subject; mode:'practice'|'exam'; title:string; questionIds:string[]; answers:Record<string,number>; checked:string[]; startedAt:number; deadlineAt:number|null; current:number }
export type QuizAttempt = { id:string; subject:Subject; mode:'practice'|'exam'; title:string; questionIds:string[]; answers:Record<string,number>; correct:number; completedAt:number }
export type WritingDraft = { text:string; startedAt:number; deadlineAt:number; submittedAt:number|null; selfScores:Record<string,number>; revealed:boolean }
export type ExamPrep = { progress:Record<string,{ attempts:number; correct:number; lastCorrect:boolean; lastAt:number }>; saved:string[]; attempts:QuizAttempt[]; active:QuizSession|null; writing:Record<string,WritingDraft> }
export const emptyExam = (): ExamPrep => ({progress:{},saved:[],attempts:[],active:null,writing:{}})
export const recordAnswer = (prep:ExamPrep,id:string,isCorrect:boolean,at:number) => {
 const previous=prep.progress[id]
 prep.progress[id]={ attempts:(previous?.attempts??0)+1, correct:(previous?.correct??0)+(isCorrect?1:0), lastCorrect:isCorrect,lastAt:at }
}
export function shuffled<T>(items:readonly T[],rand=Math.random):T[] {
 const result=[...items]
 for(let i=result.length-1;i>0;i--){const j=Math.floor(rand()*(i+1)); [result[i],result[j]]=[result[j]!,result[i]!]}
 return result
}
export const optionOrder = (sessionId:string,questionId:string) => {
 let seed=2166136261
 for(const ch of sessionId+questionId) seed=Math.imul(seed^ch.charCodeAt(0),16777619)
 return shuffled([0,1,2,3],()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296})
}
export function timeLeft(deadline:number|null,now:number) { return deadline===null?null:Math.max(0,Math.ceil((deadline-now)/1000)) }
export function formatClock(seconds:number){return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')}
