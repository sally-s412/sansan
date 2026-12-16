export type Subject = 'law' | 'english'
export type Question = { id: string; subject: Subject; topic: string; reference?: string; prompt: string; options: string[]; answer: number; explanation: string; passage?: string }
// Stable IDs depend on explicitly assigned item numbers; positions are balanced by item number.
export function question(subject: Subject, topic: string, n: number, reference: string, prompt: string, correct: string, wrong: string[], explanation: string, passage?: string): Question {
  const answer = (n - 1) % 4
  const options = [...wrong]
  options.splice(answer, 0, correct)
  return { id: `${subject}-${topic}-${n}`, subject, topic, reference: reference || undefined, prompt, options, answer, explanation, passage }
}
