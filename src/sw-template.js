/* SanSan service worker — tạo tự động khi build (vite.config.ts). Không sửa tay trong dist. */
const VERSION = '__VERSION__'
const PRECACHE = __PRECACHE__
const CACHE = `sansan-${VERSION}`
const RUNTIME = 'sansan-runtime'

self.addEventListener('install', (event) => {
  // Không skipWaiting tự động: bản mới chỉ kích hoạt khi người dùng bấm "Cập nhật" (tránh mất bài đang làm).
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))))
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('sansan-') && k !== CACHE && k !== RUNTIME) await caches.delete(k)
    await self.clients.claim()
  })())
})

self.addEventListener('message', (event) => { if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting() })

const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/api/')) return

  // Điều hướng (deep link như /on-thi/phong-thi): ưu tiên mạng để luôn có HTML khớp chunk mới;
  // mạng chậm/mất thì dùng index.html đã cache của CHÍNH phiên bản này (khớp với chunk trong cache).
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await Promise.race([fetch(req), timeout(4000)])
        if (res && res.ok) return res
        throw new Error('bad')
      } catch {
        const cached = (await caches.match('/index.html', { cacheName: CACHE, ignoreVary: true })) || (await caches.match('/index.html', { ignoreVary: true }))
        return cached || new Response('<!doctype html><meta charset="utf-8"><title>SanSan</title><p style="font-family:system-ui;padding:24px">SanSan đang ngoại tuyến và chưa tải xong lần đầu. Hãy mở lại khi có mạng.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
      }
    })())
    return
  }

  // Tài nguyên có hash (/assets/*), font, icon: cache-first.
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    event.respondWith((async () => {
      // ignoreVary: request module có header Origin, bản precache thì không — tránh trượt cache do Vary.
      const hit = await caches.match(req, { ignoreVary: true })
      if (hit) return hit
      const res = await fetch(req)
      if (res.ok) { const c = await caches.open(RUNTIME); void c.put(req, res.clone()) }
      return res
    })())
    return
  }

  // Còn lại (manifest, favicon…): mạng trước, rơi về cache.
  event.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); void caches.open(RUNTIME).then((c) => c.put(req, copy)) }
    return res
  }).catch(async () => (await caches.match(req, { ignoreVary: true })) || Response.error()))
})
