/** Backend lưu trữ: IndexedDB (chính) và bộ nhớ tạm (dự phòng khi trình duyệt chặn). */

export interface Backend {
  kind: 'indexeddb' | 'memory'
  load(key: string): Promise<unknown | null>
  save(key: string, value: unknown): Promise<void>
  remove(key: string): Promise<void>
}

const STORE = 'kv'

function promisify<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function openIdbBackend(dbName = 'sansan-studio', idb: IDBFactory | undefined = globalThis.indexedDB): Promise<Backend> {
  if (!idb) throw new Error('IndexedDB không khả dụng')
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = idb.open(dbName, 1)
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
    req.onblocked = () => reject(new Error('IndexedDB bị chặn bởi tab khác'))
  })
  const tx = (mode: IDBTransactionMode) => db.transaction(STORE, mode).objectStore(STORE)
  const done = (t: IDBTransaction) =>
    new Promise<void>((resolve, reject) => {
      t.oncomplete = () => resolve()
      t.onerror = () => reject(t.error)
      t.onabort = () => reject(t.error ?? new Error('Giao dịch bị hủy'))
    })
  return {
    kind: 'indexeddb',
    async load(key) {
      const v = await promisify(tx('readonly').get(key))
      return v ?? null
    },
    async save(key, value) {
      const store = tx('readwrite')
      store.put(value, key)
      await done(store.transaction)
    },
    async remove(key) {
      const store = tx('readwrite')
      store.delete(key)
      await done(store.transaction)
    },
  }
}

export function memoryBackend(): Backend {
  const m = new Map<string, unknown>()
  return {
    kind: 'memory',
    async load(k) {
      return m.has(k) ? structuredClone(m.get(k)) : null
    },
    async save(k, v) {
      m.set(k, structuredClone(v))
    },
    async remove(k) {
      m.delete(k)
    },
  }
}

/** Nhận diện lỗi hết dung lượng để báo người dùng. */
export function isQuotaError(e: unknown): boolean {
  if (!(e instanceof Error) && !(typeof DOMException !== 'undefined' && e instanceof DOMException)) return false
  const name = (e as { name?: string }).name ?? ''
  return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || /quota/i.test((e as Error).message ?? '')
}
