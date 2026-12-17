/**
 * Đồng bộ không cần tài khoản. Máy khách gửi `id` = SHA-256 của mã đồng bộ (máy chủ không bao giờ thấy mã)
 * và dữ liệu đã mã hóa AES-GCM bằng khóa suy ra từ mã. Máy chủ chỉ cất chuỗi mã hóa + số phiên bản (rev).
 * Lưu trên Redis (Upstash, qua tích hợp Vercel). Thiếu biến môi trường → tính năng tắt (503).
 */
export type Env = { KV_REST_API_URL?: string; KV_REST_API_TOKEN?: string; UPSTASH_REDIS_REST_URL?: string; UPSTASH_REDIS_REST_TOKEN?: string }
export type Reply = { status: number; body: Record<string, unknown> }
export type Redis = (cmd: (string | number)[]) => Promise<unknown>

export const LIMITS = { data: 1_500_000, body: 1_600_000, ttlDays: 365, perMinute: 40 }
const ID = /^[0-9a-f]{64}$/
const B64 = /^[A-Za-z0-9+/=]+$/

export function redisFromEnv(env: Env, fetchImpl: typeof fetch = fetch): Redis | null {
  const url = env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL
  const token = env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null
  return async (cmd) => {
    const r = await fetchImpl(url, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(cmd) })
    const j = (await r.json().catch(() => ({}))) as { result?: unknown; error?: string }
    if (!r.ok || j.error) throw new Error(j.error ?? `redis ${r.status}`)
    return j.result
  }
}

/** Ghi có điều kiện: chỉ ghi khi rev hiện tại khớp baseRev (tránh hai máy ghi đè nhau). */
const CAS = `local cur = redis.call('HGET', KEYS[1], 'rev') or '0'
if cur ~= ARGV[1] then return {0, cur} end
redis.call('HSET', KEYS[1], 'rev', ARGV[2], 'iv', ARGV[3], 'data', ARGV[4], 'at', ARGV[5])
redis.call('EXPIRE', KEYS[1], ARGV[6])
return {1, ARGV[2]}`

const key = (id: string) => `sansan:sync:${id}`

async function limited(redis: Redis, ip: string) {
  const k = `sansan:rl:${ip}:${Math.floor(Date.now() / 60_000)}`
  const n = Number(await redis(['INCR', k]))
  if (n === 1) await redis(['EXPIRE', k, 70])
  return n > LIMITS.perMinute
}

export async function handle(method: string, url: URL, bodyText: string, ip: string, redis: Redis | null): Promise<Reply> {
  if (!redis) return { status: 503, body: { error: 'Đồng bộ chưa được bật trên máy chủ.', configured: false } }
  if (method === 'GET' && !url.searchParams.get('id')) return { status: 200, body: { configured: true } }
  try {
    if (await limited(redis, ip)) return { status: 429, body: { error: 'Quá nhiều yêu cầu đồng bộ. Thử lại sau một phút.' } }
    if (method === 'GET' || method === 'DELETE') {
      const id = url.searchParams.get('id') ?? ''
      if (!ID.test(id)) return { status: 400, body: { error: 'Mã đồng bộ không hợp lệ.' } }
      if (method === 'DELETE') { await redis(['DEL', key(id)]); return { status: 200, body: { deleted: true } } }
      const flat = (await redis(['HGETALL', key(id)])) as string[] | null
      if (!flat || flat.length === 0) return { status: 404, body: { error: 'Chưa có dữ liệu cho mã này.' } }
      const h: Record<string, string> = {}
      for (let i = 0; i < flat.length; i += 2) h[flat[i]] = flat[i + 1]
      return { status: 200, body: { rev: Number(h.rev), iv: h.iv, data: h.data, at: Number(h.at) } }
    }
    if (method === 'PUT') {
      if (bodyText.length > LIMITS.body) return { status: 413, body: { error: 'Dữ liệu quá lớn để đồng bộ (tối đa khoảng 1 MB sau nén).' } }
      let b: Record<string, unknown>
      try { b = JSON.parse(bodyText) } catch { return { status: 400, body: { error: 'Yêu cầu không phải JSON.' } } }
      const { id, iv, data } = b
      const baseRev = Number(b.baseRev)
      if (typeof id !== 'string' || !ID.test(id)) return { status: 400, body: { error: 'Mã đồng bộ không hợp lệ.' } }
      if (!Number.isInteger(baseRev) || baseRev < 0) return { status: 400, body: { error: 'Phiên bản không hợp lệ.' } }
      if (typeof iv !== 'string' || !B64.test(iv) || iv.length > 32) return { status: 400, body: { error: 'Dữ liệu mã hóa không hợp lệ.' } }
      if (typeof data !== 'string' || !B64.test(data)) return { status: 400, body: { error: 'Dữ liệu mã hóa không hợp lệ.' } }
      if (data.length > LIMITS.data) return { status: 413, body: { error: 'Dữ liệu quá lớn để đồng bộ (tối đa khoảng 1 MB sau nén).' } }
      const at = Date.now()
      const r = (await redis(['EVAL', CAS, 1, key(id), String(baseRev), String(baseRev + 1), iv, data, String(at), LIMITS.ttlDays * 86400])) as [number, string]
      if (Number(r[0]) !== 1) return { status: 409, body: { error: 'Dữ liệu trên máy chủ đã thay đổi.', rev: Number(r[1]) } }
      return { status: 200, body: { rev: baseRev + 1, at } }
    }
    return { status: 405, body: { error: 'Phương thức không hỗ trợ.' } }
  } catch {
    return { status: 502, body: { error: 'Máy chủ đồng bộ tạm thời lỗi. Dữ liệu trên máy này vẫn an toàn.' } }
  }
}
