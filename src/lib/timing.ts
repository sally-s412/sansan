/** Thời lượng: phân tích "m:ss", "h:mm:ss", "90" (giây), "1p30" ; cộng rundown; back-time. */

export type Parsed = { ok: true; seconds: number } | { ok: false; reason: 'empty' | 'invalid' }

export function parseDuration(input: string): Parsed {
  const s = input.trim().replace(/\s+/g, '')
  if (!s) return { ok: false, reason: 'empty' }
  // "90" hoặc "90s"
  let m = /^(\d{1,5})s?$/i.exec(s)
  if (m) return { ok: true, seconds: Number(m[1]) }
  // "1p30", "1p", "1m30s"
  m = /^(\d{1,3})(?:p|m)(?:(\d{1,2})s?)?$/i.exec(s)
  if (m) {
    const sec = m[2] ? Number(m[2]) : 0
    if (sec >= 60) return { ok: false, reason: 'invalid' }
    return { ok: true, seconds: Number(m[1]) * 60 + sec }
  }
  // "m:ss" / "h:mm:ss" (dấu ':' hoặc '.')
  m = /^(\d{1,3})[:.](\d{2})(?:[:.](\d{2}))?$/.exec(s)
  if (m) {
    if (m[3] !== undefined) {
      const [h, mm, ss] = [Number(m[1]), Number(m[2]), Number(m[3])]
      if (mm >= 60 || ss >= 60) return { ok: false, reason: 'invalid' }
      return { ok: true, seconds: h * 3600 + mm * 60 + ss }
    }
    const [mm, ss] = [Number(m[1]), Number(m[2])]
    if (ss >= 60) return { ok: false, reason: 'invalid' }
    return { ok: true, seconds: mm * 60 + ss }
  }
  return { ok: false, reason: 'invalid' }
}

export function formatDuration(totalSeconds: number): string {
  const sign = totalSeconds < 0 ? '−' : ''
  const t = Math.abs(Math.round(totalSeconds))
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const s = t % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${sign}${h}:${pad(m)}:${pad(s)}` : `${sign}${m}:${pad(s)}`
}

export interface SumResult {
  total: number
  /** chỉ số các mục bỏ trống thời lượng */
  missing: number[]
  /** chỉ số các mục nhập sai định dạng */
  invalid: number[]
}

/** Cộng thời lượng. Mục trống/sai KHÔNG được tính là 0 một cách im lặng — được trả về để báo. */
export function sumDurations(values: string[]): SumResult {
  const out: SumResult = { total: 0, missing: [], invalid: [] }
  values.forEach((v, i) => {
    const p = parseDuration(v)
    if (p.ok) out.total += p.seconds
    else if (p.reason === 'empty') out.missing.push(i)
    else out.invalid.push(i)
  })
  return out
}

export type Balance = { state: 'over' | 'under' | 'on'; delta: number }

/** So sánh tổng với mục tiêu; trong ±tolerance giây là "đúng giờ". */
export function compareToTarget(total: number, target: number, tolerance = 5): Balance {
  const delta = total - target
  if (Math.abs(delta) <= tolerance) return { state: 'on', delta }
  return { state: delta > 0 ? 'over' : 'under', delta }
}

/** Phân tích giờ đồng hồ "HH:MM:SS" hoặc "HH:MM" → giây trong ngày. */
export function parseClock(input: string): number | null {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(input.trim())
  if (!m) return null
  const h = Number(m[1]), mm = Number(m[2]), ss = Number(m[3] ?? 0)
  if (h > 23 || mm > 59 || ss > 59) return null
  return h * 3600 + mm * 60 + ss
}

export function formatClock(sec: number): string {
  const t = ((Math.round(sec) % 86400) + 86400) % 86400
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor((t % 3600) / 60))}:${pad(t % 60)}`
}

/**
 * Giờ bắt đầu dự kiến (front-time) và back-time của từng mục.
 * back-time: tính ngược từ giờ kết thúc = start + target.
 * Mục không có thời lượng hợp lệ → null cho các mục từ đó trở đi (front) / trở về trước (back).
 */
export function timeline(startClock: number, targetSec: number, durations: (number | null)[]) {
  const front: (number | null)[] = []
  let t: number | null = startClock
  for (const d of durations) {
    front.push(t)
    t = t === null || d === null ? null : t + d
  }
  const back: (number | null)[] = new Array(durations.length).fill(null)
  let b: number | null = startClock + targetSec
  for (let i = durations.length - 1; i >= 0; i--) {
    const d = durations[i]
    b = b === null || d === null ? null : b - d
    back[i] = b
  }
  return { front, back }
}

/** Đếm âm tiết tiếng Việt (xấp xỉ bằng số từ cách nhau bởi khoảng trắng). */
export function countSyllables(text: string): number {
  const words = text.trim().split(/[\s\-–—/]+/).filter((w) => /[\p{L}\p{N}]/u.test(w))
  return words.length
}

/** Ước tính giây đọc lời bình. rate = âm tiết/giây (mặc định giả định 2,5). */
export function estimateReadSeconds(text: string, rate = 2.5): number {
  if (!(rate > 0)) return 0
  return Math.round(countSyllables(text) / rate)
}

export function parseRate(input: string): number | null {
  const n = Number(input.replace(',', '.'))
  return Number.isFinite(n) && n >= 1 && n <= 6 ? n : null
}
