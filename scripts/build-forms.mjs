// Sinh thêm đề cố định (không sửa đề đã có). Chạy: node scripts/build-forms.mjs [--date=YYYY-MM-DD]
import './ts-loader.mjs'
import { writeFileSync } from 'node:fs'
const { LAW, ENGLISH, BY_ID } = await import('../src/content/exam/index.ts')
const { FORMS, buildNewForms, validateForm } = await import('../src/content/exam/forms.ts')
const date = process.argv.find((a) => a.startsWith('--date='))?.slice(7) ?? new Date().toISOString().slice(0, 10)
const added = [
  ...buildNewForms('law', LAW, FORMS, { max: 5, prefix: 'KTC', createdAt: date }),
  ...buildNewForms('english', ENGLISH, FORMS, { max: 5, prefix: 'TA', createdAt: date }),
]
const all = [...FORMS, ...added]
const errs = all.flatMap((f) => validateForm(f, BY_ID))
if (errs.length) { console.error(errs); process.exit(1) }
const body = `// TỆP SINH TỰ ĐỘNG bởi scripts/build-forms.mjs — KHÔNG sửa tay. Đề đã phát hành giữ nguyên ID và thứ tự câu.\nimport type { ExamForm } from './forms'\nexport const GENERATED_FORMS: ExamForm[] = [\n${all.map((f) => '  ' + JSON.stringify(f)).join(',\n')},\n]\n`
writeFileSync(new URL('../src/content/exam/forms.generated.ts', import.meta.url), body)
console.log(JSON.stringify({ added: added.map((f) => f.id), total: all.map((f) => f.id) }))
