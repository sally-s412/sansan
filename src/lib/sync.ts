/**
 * Đồng bộ giữa thiết bị bằng "mã đồng bộ" — không tài khoản, không email.
 * - Mã: 20 ký tự Crockford base32 (100 bit ngẫu nhiên), chỉ lưu trên thiết bị (localStorage).
 * - id gửi máy chủ = SHA-256(mã); khóa AES-GCM 256 suy ra từ mã bằng HKDF → máy chủ không đọc được dữ liệu.
 * - Mỗi lần ghi kèm số phiên bản (rev); máy chủ từ chối nếu máy khác đã ghi trước (409) → hỏi người dùng.
 * Mất mã = mất đường đồng bộ (dữ liệu trên thiết bị vẫn còn). Không ai, kể cả SanSan, khôi phục được mã.
 */
import { APP_ID, parseBackup, SCHEMA_VERSION, type AppData } from './schema'

const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const KEY = 'sansan.sync'
const enc = new TextEncoder()

export type SyncState = { code: string; rev: number; hash: string; at: number | null }
export type SyncOutcome =
  | { kind: 'pushed' | 'pulled' | 'unchanged'; at: number }
  | { kind: 'conflict'; remoteAt: number; remoteRev: number }
  | { kind: 'error'; message: string }

export function newCode(rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const bytes = rand(20)
  return Array.from(bytes, (b) => ALPHA[b & 31]).join('').replace(/(.{5})(?=.)/g, '$1-')
}

/** Chuẩn hóa mã người dùng gõ: bỏ khoảng trắng/gạch, O→0, I/L→1. Trả null nếu sai định dạng. */
export function normalizeCode(input: string): string | null {
  const s = input.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
  if (s.length !== 20 || [...s].some((c) => !ALPHA.includes(c))) return null
  return s.replace(/(.{5})(?=.)/g, '$1-')
}

const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('')
const b64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s) }
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

export async function syncId(code: string) {
  return hex(await crypto.subtle.digest('SHA-256', enc.encode('sansan-sync-id|' + code)))
}
async function syncKey(code: string) {
  const ikm = await crypto.subtle.importKey('raw', enc.encode(code), 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('sansan-sync-v1'), info: enc.encode('aes-gcm-256') }, ikm, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}
export async function dataHash(d: AppData) {
  return hex(await crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify(d))))
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  return new Uint8Array(await new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream)).arrayBuffer())
}
const canZip = typeof CompressionStream !== 'undefined'

/** Mã hóa: byte đầu 1 = gzip, 0 = không nén (trình duyệt cũ). */
export async function seal(code: string, d: AppData) {
  const raw = enc.encode(JSON.stringify({ ...d, app: APP_ID, schemaVersion: SCHEMA_VERSION }))
  const body = canZip ? await pipe(raw, new CompressionStream('gzip')) : raw
  const plain = new Uint8Array(body.length + 1); plain[0] = canZip ? 1 : 0; plain.set(body, 1)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await syncKey(code), plain))
  return { iv: b64(iv), data: b64(ct) }
}
export async function open(code: string, iv: string, data: string): Promise<AppData | null> {
  try {
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await syncKey(code), unb64(data)))
    const body = plain[0] === 1 ? await pipe(plain.subarray(1), new DecompressionStream('gzip')) : plain.subarray(1)
    const r = parseBackup(new TextDecoder().decode(body))
    return r.ok ? r.data : null
  } catch { return null }
}

export function loadState(): SyncState | null {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return v && typeof v.code === 'string' ? v : null } catch { return null }
}
export function saveState(s: SyncState | null) {
  try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY) } catch { /* bị chặn */ }
}

type Remote = { rev: number; iv: string; data: string; at: number }
export type Api = { get(id: string): Promise<Remote | null>; put(id: string, baseRev: number, iv: string, data: string): Promise<{ ok: true; rev: number; at: number } | { ok: false; conflictRev: number }>; status(): Promise<'on' | 'off' | 'unreachable'> }

async function call(input: string, init?: RequestInit) {
  const r = await fetch(input, { cache: 'no-store', ...init })
  const j = await r.json().catch(() => ({}))
  return { r, j: j as Record<string, unknown> }
}
export const httpApi: Api = {
  async get(id) {
    const { r, j } = await call(`/api/sync?id=${id}`)
    if (r.status === 404) return null
    if (!r.ok) throw new Error(String(j.error ?? `Lỗi ${r.status}`))
    return j as unknown as Remote
  },
  async put(id, baseRev, iv, data) {
    const { r, j } = await call('/api/sync', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, baseRev, iv, data }) })
    if (r.status === 409) return { ok: false, conflictRev: Number(j.rev) }
    if (!r.ok) throw new Error(String(j.error ?? `Lỗi ${r.status}`))
    return { ok: true, rev: Number(j.rev), at: Number(j.at) }
  },
  async status() {
    try {
      const r = await fetch('/api/sync', { cache: 'no-store' })
      if (!(r.headers.get('content-type') ?? '').includes('json')) return 'unreachable'
      return (await r.json()).configured ? 'on' : 'off'
    } catch { return 'unreachable' }
  },
}

/**
 * Một lượt đồng bộ. `local` là dữ liệu hiện tại; `replace` thay dữ liệu máy này bằng bản từ máy chủ.
 * force: 'push' ghi đè máy chủ bằng máy này; 'pull' lấy bản máy chủ.
 */
export async function syncOnce(state: SyncState, local: AppData, replace: (d: AppData) => void, api: Api = httpApi, force?: 'push' | 'pull'): Promise<{ state: SyncState; outcome: SyncOutcome }> {
  try {
    const id = await syncId(state.code)
    const localHash = await dataHash(local)
    const remote = await api.get(id)
    const pull = async (rm: Remote) => {
      const d = await open(state.code, rm.iv, rm.data)
      if (!d) return { state, outcome: { kind: 'error', message: 'Không giải mã được dữ liệu trên máy chủ (sai mã hoặc dữ liệu hỏng).' } as SyncOutcome }
      replace(d)
      return { state: { ...state, rev: rm.rev, hash: await dataHash(d), at: Date.now() }, outcome: { kind: 'pulled', at: rm.at } as SyncOutcome }
    }
    const push = async (baseRev: number) => {
      const { iv, data } = await seal(state.code, local)
      const r = await api.put(id, baseRev, iv, data)
      if (!r.ok) return { state, outcome: { kind: 'conflict', remoteAt: remote?.at ?? 0, remoteRev: r.conflictRev } as SyncOutcome }
      return { state: { ...state, rev: r.rev, hash: localHash, at: Date.now() }, outcome: { kind: 'pushed', at: r.at } as SyncOutcome }
    }
    if (force === 'pull') return remote ? pull(remote) : push(0)
    if (force === 'push') return push(remote?.rev ?? 0)
    if (!remote) return push(0)
    const localChanged = localHash !== state.hash
    if (remote.rev === state.rev) return localChanged ? push(remote.rev) : { state: { ...state, at: Date.now() }, outcome: { kind: 'unchanged', at: remote.at } }
    if (!localChanged) return pull(remote)
    return { state, outcome: { kind: 'conflict', remoteAt: remote.at, remoteRev: remote.rev } }
  } catch (e) {
    return { state, outcome: { kind: 'error', message: (e as Error).message || 'Không kết nối được máy chủ đồng bộ.' } }
  }
}
