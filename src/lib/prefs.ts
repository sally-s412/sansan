/** Tùy chọn nhỏ lưu localStorage (theme). Dữ liệu học tập ở IndexedDB. */
import { useSyncExternalStore } from 'react'

export type ThemePref = 'system' | 'light' | 'dark'
const KEY = 'sansan.theme'
const listeners = new Set<() => void>()

function readTheme(): ThemePref {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}
let theme: ThemePref = typeof window === 'undefined' ? 'system' : readTheme()

export function resolvedTheme(t: ThemePref = theme): 'light' | 'dark' {
  if (t !== 'system') return t
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme() {
  document.documentElement.dataset.theme = resolvedTheme()
}

export function setTheme(t: ThemePref) {
  theme = t
  try {
    if (t === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, t)
  } catch {
    /* localStorage bị chặn: vẫn đổi trong phiên */
  }
  applyTheme()
  listeners.forEach((l) => l())
}

export function useTheme(): ThemePref {
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => theme)
}

if (typeof window !== 'undefined' && typeof matchMedia !== 'undefined') {
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (theme === 'system') applyTheme() })
}
