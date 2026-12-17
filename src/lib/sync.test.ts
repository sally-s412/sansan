import { describe, expect, it } from 'vitest'
import { emptyData, type AppData } from './schema'
import { newCode, normalizeCode, open, seal, syncId, syncOnce, type Api, type SyncState } from './sync'

function memApi() {
  let rec: { rev: number; iv: string; data: string; at: number } | null = null
  const seen: string[] = []
  const api: Api = {
    async get(id) { seen.push(id); return rec },
    async put(id, baseRev, iv, data) { seen.push(id); const cur = rec?.rev ?? 0; if (cur !== baseRev) return { ok: false, conflictRev: cur }; rec = { rev: cur + 1, iv, data, at: Date.now() }; return { ok: true, rev: cur + 1, at: rec.at } },
    async status() { return 'on' },
  }
  return { api, seen, raw: () => rec }
}
const withNote = (d: AppData, text: string): AppData => ({ ...d, notes: [...d.notes, { id: text, title: text, body: text, createdAt: '2026-12-17T00:00:00.000Z', updatedAt: '2026-12-17T00:00:00.000Z' }] })

describe('đồng bộ bằng mã (máy khách)', () => {
  it('mã 20 ký tự, chuẩn hóa được lỗi gõ', () => {
    const c = newCode()
    expect(c).toMatch(/^[0-9A-Z]{5}(-[0-9A-Z]{5}){3}$/)
    expect(normalizeCode(c.toLowerCase().replace(/-/g, ' '))).toBe(c)
    expect(normalizeCode('ABC')).toBeNull()
  })
  it('máy chủ chỉ thấy id băm và bản mã hóa', async () => {
    const code = newCode()
    const d = withNote(emptyData(), 'ghi chú bí mật')
    const { iv, data } = await seal(code, d)
    expect(atob(data)).not.toContain('bí mật')
    expect(await syncId(code)).toMatch(/^[0-9a-f]{64}$/)
    expect((await open(code, iv, data))?.notes.length).toBe(1)
    expect(await open(newCode(), iv, data)).toBeNull()
  })
  it('máy A đẩy, máy B lấy về, sửa và đẩy, máy A nhận lại', async () => {
    const { api } = memApi(); const code = newCode()
    let a = withNote(emptyData(), 'A1'); let b = emptyData()
    let sa: SyncState = { code, rev: 0, hash: '', at: null }
    let r = await syncOnce(sa, a, (d) => { a = d }, api); sa = r.state
    expect(r.outcome.kind).toBe('pushed')
    let sb: SyncState = { code, rev: 0, hash: '', at: null }
    r = await syncOnce(sb, b, (d) => { b = d }, api)
    expect(r.outcome.kind).toBe('conflict')
    r = await syncOnce(sb, b, (d) => { b = d }, api, 'pull'); sb = r.state
    expect(b.notes.length).toBe(1)
    b = withNote(b, 'B1')
    r = await syncOnce(sb, b, (d) => { b = d }, api); sb = r.state
    expect(r.outcome.kind).toBe('pushed')
    r = await syncOnce(sa, a, (d) => { a = d }, api); sa = r.state
    expect(r.outcome.kind).toBe('pulled')
    expect(a.notes.map((n) => n.title)).toEqual(['A1', 'B1'])
    r = await syncOnce(sa, a, (d) => { a = d }, api)
    expect(r.outcome.kind).toBe('unchanged')
  })
  it('hai máy cùng sửa → báo xung đột, không tự ghi đè', async () => {
    const { api, raw } = memApi(); const code = newCode()
    let a = emptyData(); let b = emptyData()
    let sa: SyncState = { code, rev: 0, hash: '', at: null }
    sa = (await syncOnce(sa, a, (d) => { a = d }, api)).state
    let sb: SyncState = { ...sa }
    a = withNote(a, 'A'); b = withNote(b, 'B')
    sa = (await syncOnce(sa, a, (d) => { a = d }, api)).state
    const before = raw()!.data
    const r = await syncOnce(sb, b, (d) => { b = d }, api)
    expect(r.outcome.kind).toBe('conflict')
    expect(raw()!.data).toBe(before)
    sb = (await syncOnce(sb, b, (d) => { b = d }, api, 'push')).state
    expect(sb.rev).toBe(3)
  })
})
