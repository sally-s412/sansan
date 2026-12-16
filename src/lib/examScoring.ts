import { BY_ID } from '../content/exam'
import type { Question } from '../content/exam/types'
import type { QuizAttempt } from './examState'

/** Ngưỡng mô phỏng vòng 1: mỗi phần tối thiểu 30/60 câu đúng, tính độc lập (theo thông báo VTC News, VOV). */
export const ROUND1_PASS = 30
export const ROUND1_TOTAL = 60

export type AttemptScore = { total:number; correct:number; wrong:number; unanswered:number; passed:boolean; byTopic:{topic:string; correct:number; total:number}[] }

export function scoreAnswers(questionIds:readonly string[], answers:Record<string,number>, lookup:(id:string)=>Question|undefined = (id)=>BY_ID.get(id)):AttemptScore {
 let correct=0, wrong=0, unanswered=0
 const topics=new Map<string,{correct:number; total:number}>()
 for(const id of questionIds){
  const q=lookup(id); if(!q) continue
  const t=topics.get(q.topic) ?? {correct:0,total:0}; t.total++
  const a=answers[id]
  if(a===undefined) unanswered++
  else if(a===q.answer){correct++; t.correct++}
  else wrong++
  topics.set(q.topic,t)
 }
 const total=correct+wrong+unanswered
 return { total, correct, wrong, unanswered, passed: total===ROUND1_TOTAL && correct>=ROUND1_PASS, byTopic:[...topics].map(([topic,v])=>({topic,...v})) }
}

/** Ngưỡng đạt của một phần thi trắc nghiệm vòng 1 (đề đủ 60 câu). */
export const passesRound1Part = (correct:number, total = ROUND1_TOTAL) => total===ROUND1_TOTAL && correct>=ROUND1_PASS

/** Kết quả mô phỏng đầy đủ vòng 1: hai bài độc lập; phần miễn (đã xác nhận) không tính. */
export function round1Outcome(law:QuizAttempt|undefined, english:QuizAttempt|undefined, englishExempt:boolean) {
 const lawOk = law ? passesRound1Part(law.correct, law.questionIds.length) : null
 const engOk = englishExempt ? true : english ? passesRound1Part(english.correct, english.questionIds.length) : null
 const complete = lawOk!==null && engOk!==null
 return { lawOk, engOk, complete, passed: complete && lawOk===true && engOk===true }
}

const round2 = (n:number) => Math.round(n*100)/100

/**
 * Vòng 2 theo hình thức viết + phỏng vấn: tổng = viết×0,7 + phỏng vấn×0,3 (thang 100), mỗi phần phải từ 50 điểm.
 * Hình thức thực hành: điểm thực hành từ 50. Làm tròn 2 chữ số thập phân. Đạt ngưỡng ≠ trúng tuyển.
 */
export function round2Outcome(input:{writing?:number|null; interview?:number|null; practical?:number|null}) {
 const valid = (n:number|null|undefined): n is number => typeof n==='number' && Number.isFinite(n) && n>=0 && n<=100
 if(valid(input.practical)) return { mode:'practical' as const, total: round2(input.practical), passed: input.practical>=50, reason: input.practical>=50 ? null : 'Điểm thực hành dưới 50.' }
 if(!valid(input.writing) || !valid(input.interview)) return null
 const total = round2(input.writing*0.7 + input.interview*0.3)
 const reason = input.writing<50 ? 'Điểm viết dưới 50.' : input.interview<50 ? 'Điểm phỏng vấn dưới 50.' : null
 return { mode:'combined' as const, total, passed: reason===null, reason }
}
