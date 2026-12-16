/** Vercel Function: POST /api/grade — chấm thử bài viết vòng 2. GET trả về trạng thái bật/tắt. */
import { handlePost, isConfigured } from './_lib/grade-core.js'

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })

export function GET() {
  return json(200, { configured: isConfigured(process.env) })
}

export async function POST(request: Request) {
  const r = await handlePost(process.env, request.headers.get('x-sansan-token'), await request.text())
  return json(r.status, r.body)
}
