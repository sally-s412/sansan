/** Điều phối đồng bộ tự động: khi mở app, khi có mạng lại, khi rời app và ~15 giây sau mỗi thay đổi. */
import { useSyncExternalStore } from 'react'
import { store } from './store'
import { httpApi, loadState, newCode, normalizeCode, saveState, syncId, syncOnce, type Api, type SyncState } from './sync'

export type SyncView = { state: SyncState | null; phase: 'off' | 'idle' | 'syncing' | 'ok' | 'conflict' | 'error'; message: string | null; remoteAt: number | null }

let api: Api = httpApi
let view: SyncView = { state: loadState(), phase: loadState() ? 'idle' : 'off', message: null, remoteAt: null }
const listeners = new Set<() => void>()
const set = (v: Partial<SyncView>) => { view = { ...view, ...v }; listeners.forEach((l) => l()) }
let running: Promise<void> | null = null
let timer: ReturnType<typeof setTimeout> | null = null

async function run(force?: 'push' | 'pull') {
  const st = view.state
  if (!st || (view.phase === 'conflict' && !force)) return
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return
  if (running) { await running; if (!force) return }
  running = (async () => {
    set({ phase: 'syncing', message: null })
    await store.flush()
    const { state, outcome } = await syncOnce(st, store.get(), (d) => store.replace(d), api, force)
    if (outcome.kind === 'pulled') await store.flush()
    saveState(state)
    if (outcome.kind === 'conflict') set({ state, phase: 'conflict', remoteAt: outcome.remoteAt, message: null })
    else if (outcome.kind === 'error') set({ state, phase: 'error', message: outcome.message })
    else set({ state, phase: 'ok', message: null, remoteAt: outcome.at })
  })()
  try { await running } finally { running = null }
}

export const sync = {
  subscribe(fn: () => void) { listeners.add(fn); return () => listeners.delete(fn) },
  get: () => view,
  now: () => run(),
  /** Tạo mã mới cho máy này và đẩy dữ liệu hiện tại lên. */
  async create() { const state = { code: newCode(), rev: 0, hash: '', at: null }; saveState(state); set({ state, phase: 'idle' }); await run('push'); return state.code },
  /** Dùng mã từ máy khác: thay dữ liệu máy này bằng bản đã đồng bộ. */
  async connect(input: string) {
    const code = normalizeCode(input)
    if (!code) return 'Mã không đúng định dạng (20 ký tự, ví dụ ABCDE-12345-…).'
    const remote = await api.get(await syncId(code)).catch(() => undefined)
    if (remote === undefined) return 'Không kết nối được máy chủ đồng bộ.'
    if (remote === null) return 'Chưa có dữ liệu nào cho mã này. Kiểm tra lại mã trên máy kia.'
    const state = { code, rev: 0, hash: '', at: null }
    saveState(state); set({ state, phase: 'idle' })
    await run('pull')
    return view.phase === 'error' ? view.message : null
  },
  resolve: (keep: 'this' | 'remote') => run(keep === 'this' ? 'push' : 'pull'),
  disconnect() { saveState(null); set({ state: null, phase: 'off', message: null, remoteAt: null }) },
  status: () => api.status(),
  /** Chỉ dùng trong kiểm thử. */
  _setApi(a: Api) { api = a },
}

export function useSync(): SyncView {
  return useSyncExternalStore(sync.subscribe, sync.get)
}

let started = false
export function startAutoSync() {
  if (started || typeof window === 'undefined') return
  started = true
  const kick = () => { void run() }
  const unsub = store.subscribe(() => {
    if (!view.state || store.status().state === 'loading') return
    if (timer) clearTimeout(timer)
    timer = setTimeout(kick, 15_000)
  })
  window.addEventListener('online', kick)
  document.addEventListener('visibilitychange', kick)
  // Lượt đầu sau khi store nạp xong.
  const wait = () => (store.status().state === 'loading' ? setTimeout(wait, 200) : kick())
  wait()
  return unsub
}
