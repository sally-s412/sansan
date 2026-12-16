/**
 * PWA: đăng ký service worker, phát hiện bản mới, trạng thái online/offline, cài đặt app.
 * Bản mới KHÔNG tự kích hoạt: người dùng bấm "Cập nhật" ở thời điểm an toàn (không đang làm bài thi/bài viết).
 */
import { useSyncExternalStore } from 'react'
import { store } from './store'

type State = { updateReady: boolean; online: boolean; installEvent: BeforeInstallPromptEvent | null; installed: boolean; swActive: boolean }
interface BeforeInstallPromptEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

let state: State = { updateReady: false, online: typeof navigator === 'undefined' ? true : navigator.onLine, installEvent: null, installed: false, swActive: false }
const listeners = new Set<() => void>()
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()) }
let waiting: ServiceWorker | null = null

export const isStandalone = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true)

export function platform(): 'ios' | 'android' | 'other' {
  if (typeof navigator === 'undefined') return 'other'
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  return 'other'
}

/** Đang có phiên thi/bài viết có giờ: không đề nghị tải lại trang. */
export function inTimedWork(): boolean {
  const p = store.get().examPrep
  if (!p) return false
  const now = Date.now()
  if (p.active?.deadlineAt && p.active.deadlineAt > now) return true
  if (Object.values(p.writing).some((d) => !d.submittedAt && d.deadlineAt > now)) return true
  if ((p.interviews ?? []).some((s) => !s.submittedAt && (s.deadlineAt === null || s.deadlineAt > now) && now - s.prepStartedAt < 60 * 60_000)) return true
  return false
}

let updateRequested = false

export function registerPwa() {
  if (typeof window === 'undefined') return
  window.addEventListener('online', () => set({ online: true }))
  window.addEventListener('offline', () => set({ online: false }))
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); set({ installEvent: e as BeforeInstallPromptEvent }) })
  window.addEventListener('appinstalled', () => set({ installed: true, installEvent: null }))
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
  let reloading = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Lần cài đầu, SW gọi clients.claim() cũng phát controllerchange: không được tải lại trang lúc đó
    // (người dùng có thể đang làm bài). Chỉ tải lại khi chính người dùng bấm "Cập nhật".
    if (reloading || !updateRequested) return
    reloading = true
    void store.flush().finally(() => window.location.reload())
  })
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then((reg) => {
      set({ swActive: !!reg.active })
      const track = (w: ServiceWorker | null) => {
        if (!w) return
        const check = () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) { waiting = w; set({ updateReady: true }) }
          if (w.state === 'activated') set({ swActive: true })
        }
        check()
        w.addEventListener('statechange', check)
      }
      track(reg.waiting)
      reg.addEventListener('updatefound', () => track(reg.installing))
      // Kiểm tra bản mới khi quay lại app (iOS standalone ít khi tải lại trang).
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void reg.update().catch(() => {}) })
    }).catch(() => { /* Trình duyệt chặn SW: app vẫn chạy online. */ })
  })
}

export async function applyUpdate() {
  if (!waiting) return window.location.reload()
  await store.flush()
  updateRequested = true
  waiting.postMessage({ type: 'SKIP_WAITING' })
}

export async function promptInstall(): Promise<boolean> {
  const e = state.installEvent
  if (!e) return false
  await e.prompt()
  const choice = await e.userChoice
  set({ installEvent: null })
  return choice.outcome === 'accepted'
}

/** Kiểm tra mức sẵn sàng offline: SW đang điều khiển trang và bộ nhớ đệm có tài nguyên. */
export async function offlineReadiness(): Promise<{ controlled: boolean; cached: number; persisted: boolean | null; estimate: string | null }> {
  const controlled = typeof navigator !== 'undefined' && !!navigator.serviceWorker?.controller
  let cached = 0
  try { for (const k of await caches.keys()) if (k.startsWith('sansan-')) cached += (await (await caches.open(k)).keys()).length } catch { /* không hỗ trợ */ }
  let persisted: boolean | null = null
  let estimate: string | null = null
  try { persisted = (await navigator.storage?.persisted?.()) ?? null } catch { /* */ }
  try { const est = await navigator.storage?.estimate?.(); if (est?.usage != null) estimate = `${(est.usage / 1024 / 1024).toFixed(1)} MB` } catch { /* */ }
  return { controlled, cached, persisted, estimate }
}

export async function requestPersist(): Promise<boolean> {
  try { return (await navigator.storage?.persist?.()) ?? false } catch { return false }
}

export function usePwa(): State {
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => state)
}
