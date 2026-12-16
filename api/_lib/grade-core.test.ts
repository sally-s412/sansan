import { describe, expect, it, vi } from 'vitest'
import type Anthropic from '@anthropic-ai/sdk'
import { handlePost, normalize, validate, type Env } from './grade-core'

const env: Env = { ANTHROPIC_API_KEY: 'sk-test', SANSAN_GRADE_TOKEN: 'token-123456789' }
const body = (over: Record<string, unknown> = {}) => JSON.stringify({ consent: true, taskId: 'W01', title: 'Tin', scenario: 'Giả định', criteria: [{ label: 'Chính xác', points: 60, guidance: 'g' }, { label: 'Cấu trúc', points: 40, guidance: 'g' }], text: 'Thành phố A thử nghiệm tuyến buýt điện E01 dài 12 km từ ngày 15/12, miễn phí tuần đầu.', ...over })
const fake = (impl: () => unknown) => { const parse = vi.fn(async () => impl()); return { client: { beta: { messages: { parse } } } as unknown as Anthropic, parse } }

describe('chấm AI vòng 2 (máy chủ)', () => {
  it('tắt khi thiếu biến môi trường', async () => {
    const r = await handlePost({}, 'x', body())
    expect(r.status).toBe(503)
    expect(r.body.configured).toBe(false)
  })
  it('từ chối mã truy cập sai và không gọi API', async () => {
    const { client, parse } = fake(() => ({}))
    expect((await handlePost(env, 'sai', body(), () => client)).status).toBe(401)
    expect((await handlePost(env, null, body(), () => client)).status).toBe(401)
    expect(parse).not.toHaveBeenCalled()
  })
  it('bắt buộc đồng ý và giới hạn kích thước', () => {
    expect(validate(JSON.parse(body({ consent: false }))).ok).toBe(false)
    expect(validate(JSON.parse(body({ text: 'ngắn' }))).ok).toBe(false)
    expect(validate(JSON.parse(body({ text: 'a'.repeat(20_001) }))).ok).toBe(false)
    expect(validate(JSON.parse(body({ criteria: [{ label: 'x', points: 500 }] }))).ok).toBe(false)
  })
  it('gửi đúng mô hình, kẹp điểm và bù tiêu chí thiếu', async () => {
    const { client, parse } = fake(() => ({ stop_reason: 'end_turn', model: 'claude-opus-5-5', parsed_output: { criteria: [{ index: 0, score: 75, comment: 'tốt' }], overall: 'ổn', strengths: ['a', 'b', 'c', 'd'], improvements: [] } }))
    const r = await handlePost(env, env.SANSAN_GRADE_TOKEN!, body(), () => client)
    expect(r.status).toBe(200)
    const call = (parse.mock.calls[0] as unknown[])[0] as { model: string; messages: { content: string }[] }
    expect(call.model).toBe('claude-opus-5-5')
    expect(call.messages[0].content).toContain('<bai_lam>')
    expect(r.body.total).toBe(60)
    expect((r.body.criteria as { score: number }[])[1].score).toBe(0)
    expect((r.body.strengths as string[]).length).toBe(3)
  })
  it('xử lý từ chối của mô hình', async () => {
    const { client } = fake(() => ({ stop_reason: 'refusal', parsed_output: null }))
    expect((await handlePost(env, env.SANSAN_GRADE_TOKEN!, body(), () => client)).status).toBe(422)
  })
  it('làm tròn điểm về bội số 0,5', () => {
    const v = validate(JSON.parse(body()))
    if (!v.ok) throw new Error()
    expect(normalize(v.input, { criteria: [{ index: 1, score: 12.3, comment: '' }], overall: '', strengths: [], improvements: [] }, 'm').criteria[1].score).toBe(12.5)
  })
})
