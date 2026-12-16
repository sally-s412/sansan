import assert from 'node:assert/strict'
import './ts-loader.mjs'
const {LAW,ENGLISH,QUESTIONS,BY_ID}=await import('../src/content/exam/index.ts')
const {SOURCES}=await import('../src/content/exam/sources.ts')
const {WRITING,INTERVIEW,INTERVIEW_RUBRIC}=await import('../src/content/exam/round2.ts')
const {FORMS,validateForm}=await import('../src/content/exam/forms.ts')
const {BLUEPRINTS}=await import('../src/content/exam/blueprint.ts')
const {PROFILES}=await import('../src/content/exam/profiles.ts')
const {NEEDS_REVIEW}=await import('../src/content/exam/index.ts')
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
assert.equal(timeLeft(1000,2000),0);assert.equal(formatClock(3600),'60:00');assert.equal(formatClock(10800),'3:00:00')
// Đề cố định: hợp lệ, độc lập (không trùng câu giữa các đề cùng môn), không chứa câu NEEDS_REVIEW.
for(const f of FORMS){assert.deepEqual(validateForm(f,BY_ID),[],f.id);for(const id of f.questionIds)assert.ok(!NEEDS_REVIEW[id],`${f.id} chứa ${id}`)}
for(const subject of ['law','english']){const ids=FORMS.filter(f=>f.subject===subject).flatMap(f=>f.questionIds);assert.equal(new Set(ids).size,ids.length,`Đề ${subject} trùng câu`)}
for(const bp of Object.values(BLUEPRINTS))assert.equal(bp.groups.reduce((a,g)=>a+g.perForm,0),bp.total)
// Không gợi ý bằng độ dài: đáp án đúng không dài hơn 1,6 lần phương án dài nhất còn lại.
for(const q of QUESTIONS){const wrong=q.options.filter((_,i)=>i!==q.answer).map(o=>o.length);assert.ok(q.options[q.answer].length<=Math.max(...wrong)*1.6+8,`${q.id}: đáp án đúng dài bất thường`)}
// Vị trí đáp án cân bằng (mỗi vị trí 15–35%).
for(const list of [LAW,ENGLISH]){for(let k=0;k<4;k++){const r=list.filter(q=>q.answer===k).length/list.length;assert.ok(r>0.15&&r<0.35,`lệch vị trí đáp án ${k}`)}}
// Vòng 2: đề tổng hợp 180′ có phần thi tổng 100 điểm; phỏng vấn có tiêu chí.
for(const t of WRITING.filter(t=>t.kind==='composite')){assert.equal(t.minutes,180);assert.equal(t.sections.reduce((a,x)=>a+x.points,0),100,t.id);assert.ok(t.sections.reduce((a,x)=>a+x.minutes,0)<=180,t.id)}
assert.equal(new Set(WRITING.map(t=>t.id)).size,WRITING.length)
for(const q of INTERVIEW){assert.ok(q.lookFor.length&&q.followUps.length&&q.tracks.length,q.id)}
assert.equal(INTERVIEW_RUBRIC.reduce((a,c)=>a+c.points,0),100)
// Hồ sơ không có vòng 2 (kỹ sư…) không được gán đề phóng viên.
for(const p of PROFILES)if(!p.round2Available)assert.equal(p.track,'none')
const p=emptyExam();recordAnswer(p,LAW[0].id,false,100);recordAnswer(p,LAW[0].id,true,200);assert.deepEqual(p.progress[LAW[0].id],{attempts:2,correct:1,lastCorrect:true,lastAt:200})
assert.ok(parseBackup(JSON.stringify(emptyData())).ok)
const data={...emptyData(),examPrep:p};assert.ok(parseBackup(JSON.stringify(data)).ok)
assert.equal(parseBackup(JSON.stringify({...data,examPrep:{...p,active:{bad:true}}})).ok,false)
console.log(JSON.stringify({law:LAW.length,lawVerified:LAW.filter(q=>q.status==='VERIFIED').length,needsReview:Object.keys(NEEDS_REVIEW).length,english:ENGLISH.length,forms:FORMS.map(f=>f.id),writing:WRITING.length,composite:WRITING.filter(t=>t.kind==='composite').length,interview:INTERVIEW.length,verifiedTopics:SOURCES.filter(s=>s.status==='bank').length,referenceOnly:SOURCES.filter(s=>s.status==='reference').length,tests:'passed'}))
