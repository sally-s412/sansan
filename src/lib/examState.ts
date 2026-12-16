import type { Subject } from '../content/exam/types'

/**
 * Trạng thái ôn thi. Mọi trường mới so với bản đầu đều là TÙY CHỌN để dữ liệu vẫn đọc được bởi bản app cũ
 * (SCHEMA_VERSION giữ nguyên 1 — bản cũ bỏ qua trường lạ). Xem docs/MIGRATION.md.
 */
export type SessionKind = 'study' | 'mock' | 'random' | 'review'
export type QuizSession = {
 id:string; subject:Subject; mode:'practice'|'exam'; title:string; questionIds:string[]; answers:Record<string,number>; checked:string[]; startedAt:number; deadlineAt:number|null; current:number
 kind?:SessionKind; formId?:string; flagged?:string[]; round1Id?:string
}
export type QuizAttempt = {
 id:string; subject:Subject; mode:'practice'|'exam'; title:string; questionIds:string[]; answers:Record<string,number>; correct:number; completedAt:number
 kind?:SessionKind; formId?:string; startedAt?:number; submittedBy?:'user'|'timeout'; round1Id?:string
}
export type WritingDraft = { text:string; startedAt:number; deadlineAt:number; submittedAt:number|null; selfScores:Record<string,number>; revealed:boolean }
export type ExamProfileChoice = { id:string; englishExempt:boolean|null; examDate:string|null; updatedAt:number }
export type InterviewSession = { id:string; questionIds:string[]; answers:Record<string,string>; prepStartedAt:number; startedAt:number|null; deadlineAt:number|null; submittedAt:number|null; selfScores:Record<string,number> }
export type Round2Scores = { writing:number|null; interview:number|null; practical:number|null }
export type ExamPrep = {
 progress:Record<string,{ attempts:number; correct:number; lastCorrect:boolean; lastAt:number }>; saved:string[]; attempts:QuizAttempt[]; active:QuizSession|null; writing:Record<string,WritingDraft>
 profile?:ExamProfileChoice; interviews?:InterviewSession[]; round2?:Round2Scores
}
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
/** Thứ tự phương án cố định theo (phiên, câu): tải lại trang không đổi thứ tự. */
export const optionOrder = (sessionId:string,questionId:string) => {
 let seed=2166136261
 for(const ch of sessionId+questionId) seed=Math.imul(seed^ch.charCodeAt(0),16777619)
 return shuffled([0,1,2,3],()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296})
}
/** Giây còn lại theo hạn tuyệt đối — đúng cả khi máy ngủ, tab bị treo hoặc offline. */
export function timeLeft(deadline:number|null,now:number) { return deadline===null?null:Math.max(0,Math.ceil((deadline-now)/1000)) }
/** mm:ss cho bài ≤ 60 phút (60:00 → 00:00); h:mm:ss khi còn hơn 60 phút (bài viết 180′). */
export function formatClock(seconds:number){
 const s=Math.max(0,Math.floor(seconds)), pad=(n:number)=>String(n).padStart(2,'0')
 if(s>3600) return `${Math.floor(s/3600)}:${pad(Math.floor(s%3600/60))}:${pad(s%60)}`
 return `${pad(Math.floor(s/60))}:${pad(s%60)}`
}
export const sessionKind = (s:{mode:'practice'|'exam';kind?:SessionKind}):SessionKind => s.kind ?? (s.mode==='exam'?'mock':'study')
