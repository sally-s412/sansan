import { registerHooks } from 'node:module'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
// Node 24 can execute these pure TS modules without external dependencies.
registerHooks({resolve(specifier,context,next){
 if(specifier.startsWith('.')&&context.parentURL&& !/\.[a-z]+$/i.test(specifier)){
  const url=new URL(specifier+'.ts',context.parentURL)
  if(existsSync(fileURLToPath(url)))return next(url.href,context)
  const idx=new URL(specifier+'/index.ts',context.parentURL)
  if(existsSync(fileURLToPath(idx)))return next(idx.href,context)
 }
 return next(specifier,context)
}})
const {LAW,ENGLISH,QUESTIONS,BY_ID}=await import('../src/content/exam/index.ts')
const {SOURCES}=await import('../src/content/exam/sources.ts')
const {WRITING,INTERVIEW}=await import('../src/content/exam/writing.ts')
const {emptyExam,recordAnswer,optionOrder,shuffled,timeLeft,formatClock}=await import('../src/lib/examState.ts')
const {emptyData,parseBackup}=await import('../src/lib/schema.ts')
assert.equal(BY_ID.size,QUESTIONS.length,'Duplicate IDs')
assert.equal(new Set(QUESTIONS.map(q=>q.prompt+'|'+(q.passage??''))).size,QUESTIONS.length,'Duplicate prompts')
assert.ok(LAW.length>=60&&ENGLISH.length>=60)
for(const q of QUESTIONS){
 assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4)
 assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.explanation.length>12)
 if(q.subject==='law')assert.ok(q.reference&&SOURCES.find(s=>s.id===q.topic&&s.status==='bank'))
 assert.deepEqual([...optionOrder('test',q.id)].sort(),[0,1,2,3])
 assert.deepEqual(optionOrder('test',q.id),optionOrder('test',q.id))
}
for(const s of SOURCES.filter(s=>s.status==='bank'))assert.ok(LAW.some(q=>q.topic===s.id))
for(const t of WRITING){assert.equal(t.criteria.reduce((sum,c)=>sum+c.points,0),100);assert.ok(t.sample&&t.instructions.length>=3)}
for(const list of [LAW,ENGLISH])assert.equal(new Set(shuffled(list).slice(0,60).map(q=>q.id)).size,60)
assert.equal(timeLeft(1000,2000),0);assert.equal(formatClock(3600),'60:00')
const p=emptyExam();recordAnswer(p,LAW[0].id,false,100);recordAnswer(p,LAW[0].id,true,200);assert.deepEqual(p.progress[LAW[0].id],{attempts:2,correct:1,lastCorrect:true,lastAt:200})
assert.ok(parseBackup(JSON.stringify(emptyData())).ok)
const data={...emptyData(),examPrep:p};assert.ok(parseBackup(JSON.stringify(data)).ok)
assert.equal(parseBackup(JSON.stringify({...data,examPrep:{...p,active:{bad:true}}})).ok,false)
console.log(JSON.stringify({law:LAW.length,english:ENGLISH.length,writing:WRITING.length,interview:INTERVIEW.length,verifiedTopics:SOURCES.filter(s=>s.status==='bank').length,referenceOnly:SOURCES.filter(s=>s.status==='reference').length,tests:'passed'}))
