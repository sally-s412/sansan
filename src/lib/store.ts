import { useSyncExternalStore } from 'react'
import { type Backend, isQuotaError, memoryBackend, openIdbBackend } from './db'
import { type AppData, emptyData, parseBackup } from './schema'

export type SaveStatus =
  | { state: 'loading' }
  | { state: 'saved'; at: string }
  | { state: 'saving' }
  | { state: 'error'; message: string }

const KEY = 'app-data'
const CORRUPT_KEY = 'app-data-unreadable'

export interface Store {
  get(): AppData
  status(): SaveStatus
  backendKind(): Backend['kind'] | null
  warning(): string | null
  subscribe(fn: () => void): () => void
  /** Cập nhật bằng công thức thao tác trên bản sao. */
  update(recipe: (draft: AppData) => void): void
  replace(next: AppData): void
  flush(): Promise<void>
  init(backend?: Backend): Promise<void>
}

export function createStore(debounceMs = 200): Store {
  let data: AppData = emptyData()
  let status: SaveStatus = { state: 'loading' }
  let backend: Backend | null = null
  let warning: string | null = null
  let timer: ReturnType<typeof setTimeout> | null = null
  let pending: Promise<void> | null = null
  // Đồng bộ nhiều tab: tab vừa lưu báo cho tab khác đọc lại, tránh tab cũ ghi đè dữ liệu mới (vd. nộp bài hai lần).
  const tabId = Math.random().toString(36).slice(2)
  let channel: BroadcastChannel | null = null
  const listeners = new Set<() => void>()
  const emit = () => listeners.forEach((l) => l())

  async function persist() {
    timer = null
    if (!backend) return
    status = { state: 'saving' }
    emit()
    const snapshot = data
    try {
      await backend.save(KEY, snapshot)
      status = { state: 'saved', at: new Date().toISOString() }
      channel?.postMessage({ type: 'saved', from: tabId })
    } catch (e) {
      status = {
        state: 'error',
        message: isQuotaError(e)
          ? 'Hết dung lượng lưu trữ của trình duyệt. Hãy xuất bản sao lưu và xóa bớt hồ sơ/phiên bản cũ.'
          : 'Không lưu được vào trình duyệt. Dữ liệu vẫn còn trong phiên này — hãy xuất bản sao lưu.',
      }
    }
    emit()
  }

  function schedule() {
    if (timer) clearTimeout(timer)
    status = { state: 'saving' }
    timer = setTimeout(() => {
      pending = persist()
    }, debounceMs)
  }

  return {
    get: () => data,
    status: () => status,
    backendKind: () => backend?.kind ?? null,
    warning: () => warning,
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    update(recipe) {
      const draft = structuredClone(data)
      recipe(draft)
      data = draft
      schedule()
      emit()
    },
    replace(next) {
      data = structuredClone(next)
      schedule()
      emit()
    },
    async flush() {
      if (timer) {
        clearTimeout(timer)
        await persist()
      } else if (pending) await pending
    },
    async init(given) {
      try {
        backend = given ?? (await openIdbBackend())
      } catch {
        backend = memoryBackend()
        warning = 'Trình duyệt không cho phép lưu trữ (có thể đang ở chế độ riêng tư). Dữ liệu chỉ còn đến khi đóng tab — hãy xuất bản sao lưu.'
      }
      if (backend.kind === 'memory' && !given) {
        warning ??= 'Đang dùng bộ nhớ tạm.'
      }
      try {
        const raw = await backend.load(KEY)
        if (raw !== null) {
          const parsed = parseBackup(JSON.stringify(raw))
          if (parsed.ok) data = parsed.data
          else {
            // Không xóa dữ liệu không đọc được: cất riêng để có thể cứu.
            await backend.save(CORRUPT_KEY, raw)
            warning = 'Dữ liệu đã lưu không đọc được nên được cất riêng; app bắt đầu với dữ liệu trống. Liên hệ hỗ trợ kỹ thuật để khôi phục.'
          }
        }
        status = { state: 'saved', at: new Date().toISOString() }
      } catch {
        status = { state: 'error', message: 'Không đọc được dữ liệu đã lưu.' }
      }
      // Rời trang/ẩn app: ghi ngay thay đổi đang chờ (debounce) để không mất khi người dùng đóng app ngay sau thao tác.
      if (!given && typeof window !== 'undefined') {
        const flushNow = () => { if (timer) { clearTimeout(timer); pending = persist() } }
        window.addEventListener('pagehide', flushNow)
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushNow() })
      }
      if (!given && typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('sansan-store')
        channel.onmessage = (ev: MessageEvent<{ type?: string; from?: string }>) => {
          if (ev.data?.type !== 'saved' || ev.data.from === tabId || timer || !backend) return
          void backend.load(KEY).then((raw) => {
            if (raw === null || timer) return
            const parsed = parseBackup(JSON.stringify(raw))
            if (parsed.ok) { data = parsed.data; emit() }
          }).catch(() => {})
        }
      }
      emit()
    },
  }
}

export const store = createStore()

if (typeof window !== 'undefined') {
  const flush = () => void store.flush()
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
}

export function useData<T>(select: (d: AppData) => T): T {
  return useSyncExternalStore(store.subscribe, () => select(store.get()))
}

export function useSaveStatus(): SaveStatus {
  return useSyncExternalStore(store.subscribe, store.status)
}
