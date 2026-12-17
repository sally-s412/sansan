/** Vercel Function: /api/sync — đồng bộ dữ liệu đã mã hóa giữa các thiết bị bằng mã đồng bộ (không tài khoản). */
import { handle, redisFromEnv } from './_lib/sync-core.js'

async function run(request: Request) {
  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown'
  const body = request.method === 'PUT' ? await request.text() : ''
  const r = await handle(request.method, new URL(request.url), body, ip, redisFromEnv(process.env))
  return new Response(JSON.stringify(r.body), { status: r.status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })
}

export const GET = run
export const PUT = run
export const DELETE = run
