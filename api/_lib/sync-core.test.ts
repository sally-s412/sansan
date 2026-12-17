import { describe, expect, it } from 'vitest'
import { handle, redisFromEnv, type Redis } from './sync-core'

function fakeRedis(): Redis & { db: Map<string, Record<string, string>> } {
  const db = new Map<string, Record<string, string>>(); const n = new Map<string, number>()
  const f = (async (cmd: (string | number)[]) => {
    const [op, ...a] = cmd.map(String)
    if (op === 'INCR') { const v = (n.get(a[0]) ?? 0) + 1; n.set(a[0], v); return v }
    if (op === 'EXPIRE') return 1
    if (op === 'DEL') { db.delete(a[0]); return 1 }
    if (op === 'HGETALL') return Object.entries(db.get(a[0]) ?? {}).flat()
    if (op === 'EVAL') { const [, , k, base, next, iv, data, at] = a; const cur = db.get(k)?.rev ?? '0'; if (cur !== base) return [0, cur]; db.set(k, { rev: next, iv, data, at }); return [1, next] }
    throw new Error(op)
  }) as Redis & { db: typeof db }
  f.db = db
  return f
}
const id = 'a'.repeat(64)
const U = (q = '') => new URL('https://x.test/api/sync' + q)
const put = (r: Redis, baseRev: number, data = 'QUJD') => handle('PUT', U(), JSON.stringify({ id, baseRev, iv: 'aXZpdml2aXZpdg==', data }), '1.1.1.1', r)

describe('đồng bộ (máy chủ)', () => {
  it('tắt khi thiếu biến môi trường', async () => {
    expect(redisFromEnv({})).toBeNull()
    expect((await handle('GET', U(), '', 'ip', null)).status).toBe(503)
  })
  it('ghi, đọc lại và tăng phiên bản', async () => {
    const r = fakeRedis()
    expect((await handle('GET', U('?id=' + id), '', 'ip', r)).status).toBe(404)
    expect((await put(r, 0)).body.rev).toBe(1)
    const got = await handle('GET', U('?id=' + id), '', 'ip', r)
    expect(got.status).toBe(200)
    expect(got.body).toMatchObject({ rev: 1, data: 'QUJD' })
  })
  it('từ chối ghi đè khi phiên bản cũ (409)', async () => {
    const r = fakeRedis()
    await put(r, 0); await put(r, 1)
    const stale = await put(r, 1, 'WFla')
    expect(stale.status).toBe(409)
    expect(stale.body.rev).toBe(2)
    expect(r.db.get('sansan:sync:' + id)!.data).toBe('QUJD')
  })
  it('kiểm tra id, base64 và kích thước', async () => {
    const r = fakeRedis()
    expect((await handle('GET', U('?id=khong-hop-le'), '', 'ip', r)).status).toBe(400)
    expect((await put(r, 0, 'không phải base64!')).status).toBe(400)
    expect((await put(r, 0, 'A'.repeat(1_500_004))).status).toBe(413)
  })
  it('giới hạn tần suất theo IP', async () => {
    const r = fakeRedis()
    let last = 0
    for (let i = 0; i < 41; i++) last = (await handle('GET', U('?id=' + id), '', '9.9.9.9', r)).status
    expect(last).toBe(429)
  })
  it('xóa dữ liệu theo mã', async () => {
    const r = fakeRedis(); await put(r, 0)
    expect((await handle('DELETE', U('?id=' + id), '', 'ip', r)).status).toBe(200)
    expect(r.db.size).toBe(0)
  })
})
