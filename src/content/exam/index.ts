import { LAW } from './law'
import { ENGLISH } from './english'
import type { Question, Subject } from './types'
export { LAW, ENGLISH }
export const QUESTIONS = [...LAW,...ENGLISH]
export const BY_ID = new Map(QUESTIONS.map(q=>[q.id,q]))
export const bank = (subject:Subject):Question[] => subject==='law'?LAW:ENGLISH
