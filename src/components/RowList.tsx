import { type ReactNode, useState } from 'react'
import { Icon } from './icons'

/**
 * Danh sách hàng có thể thêm/xóa/sắp xếp. Sắp xếp bằng nút ↑↓ (bàn phím) và kéo-thả (chuột).
 * Mỗi thay đổi thứ tự được thông báo qua aria-live.
 */
export function RowList<T extends { id: string }>({ items, onChange, renderRow, label, itemLabel, newItem, addLabel, confirmDelete }: {
  items: T[]
  onChange: (next: T[]) => void
  renderRow: (item: T, index: number, patch: (p: Partial<T>) => void) => ReactNode
  label: string
  itemLabel: (item: T, index: number) => string
  newItem: () => T
  addLabel: string
  confirmDelete?: (item: T) => boolean
}) {
  const [dragId, setDragId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const [live, setLive] = useState('')

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return
    const next = items.slice()
    const [x] = next.splice(from, 1)
    next.splice(to, 0, x)
    onChange(next)
    setLive(`Đã chuyển ${itemLabel(x, from)} tới vị trí ${to + 1} trên ${items.length}.`)
    // giữ focus trên nút vừa bấm sau khi render lại
    requestAnimationFrame(() => document.getElementById(`mv-${x.id}-${to > from ? 'down' : 'up'}`)?.focus())
  }
  const remove = (i: number) => {
    const it = items[i]
    if (confirmDelete && !confirmDelete(it)) return
    onChange(items.filter((_, j) => j !== i))
    setLive(`Đã xóa ${itemLabel(it, i)}.`)
  }
  const patchAt = (i: number) => (p: Partial<T>) => onChange(items.map((x, j) => (j === i ? { ...x, ...p } : x)))

  return (
    <div>
      <div className="sr-only" aria-live="polite">{live}</div>
      <ol className="editor-rows" aria-label={label} style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {items.map((it, i) => (
          <li
            key={it.id}
            className="erow"
            data-dragging={dragId === it.id}
            data-over={overId === it.id && dragId !== it.id}
            onDragOver={(e) => { if (dragId) { e.preventDefault(); setOverId(it.id) } }}
            onDragLeave={() => setOverId((o) => (o === it.id ? null : o))}
            onDrop={(e) => {
              e.preventDefault()
              const from = items.findIndex((x) => x.id === dragId)
              if (from >= 0) move(from, i)
              setDragId(null)
              setOverId(null)
            }}
          >
            <div className="erow-head">
              <span
                className="icon-btn drag-handle"
                draggable
                onDragStart={(e) => { setDragId(it.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', it.id) }}
                onDragEnd={() => { setDragId(null); setOverId(null) }}
                title="Kéo để sắp xếp (hoặc dùng nút lên/xuống)"
                aria-hidden="true"
              >
                <Icon name="grip" />
              </span>
              <span className="idx">{String(i + 1).padStart(2, '0')}</span>
              <span className="grow small muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{itemLabel(it, i)}</span>
              <button id={`mv-${it.id}-up`} className="icon-btn" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Chuyển ${itemLabel(it, i)} lên`}><Icon name="up" /></button>
              <button id={`mv-${it.id}-down`} className="icon-btn" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} aria-label={`Chuyển ${itemLabel(it, i)} xuống`}><Icon name="down" /></button>
              <button className="icon-btn" onClick={() => remove(i)} aria-label={`Xóa ${itemLabel(it, i)}`}><Icon name="trash" /></button>
            </div>
            {renderRow(it, i, patchAt(i))}
          </li>
        ))}
      </ol>
      <button className="btn" style={{ marginTop: 12 }} onClick={() => { const n = newItem(); onChange([...items, n]); setLive(`Đã thêm mục ${items.length + 1}.`); requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-row-first="${n.id}"]`)?.focus()) }}>
        <Icon name="plus" /> {addLabel}
      </button>
    </div>
  )
}
