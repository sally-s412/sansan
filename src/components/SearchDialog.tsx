import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { search } from '../lib/search'
import { Icon } from './icons'

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const nav = useNavigate()
  const results = useMemo(() => search(q), [q])

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal?.()
      setQ('')
      setActive(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
    if (!open && d.open) d.close()
  }, [open])

  const go = (href: string) => {
    onClose()
    nav(href)
  }

  return (
    <dialog ref={ref} className="dlg search-dlg" aria-label="Tìm kiếm toàn cục" onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="search-input-wrap">
        <Icon name="search" />
        <label htmlFor="global-search" className="sr-only">Tìm bài học, thuật ngữ, vai trò, mẫu biểu</label>
        <input
          id="global-search"
          ref={inputRef}
          value={q}
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="search-results"
          aria-activedescendant={results[active] ? `sr-${active}` : undefined}
          autoComplete="off"
          placeholder="Tìm (có dấu hoặc không dấu): kich ban, rundown, xác minh…"
          onChange={(e) => { setQ(e.target.value); setActive(0) }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
            else if (e.key === 'Enter' && results[active]) { e.preventDefault(); go(results[active].href) }
          }}
        />
        <button className="icon-btn" onClick={onClose} aria-label="Đóng tìm kiếm"><Icon name="x" /></button>
      </div>
      {q.trim() === '' ? (
        <div className="dlg-body muted small">
          <p>Gợi ý: <button className="chip" onClick={() => setQ('kịch bản hai cột')}>kịch bản hai cột</button><button className="chip" onClick={() => setQ('xac minh')}>xac minh</button><button className="chip" onClick={() => setQ('floor manager')}>floor manager</button><button className="chip" onClick={() => setQ('rundown')}>rundown</button></p>
          <p>Mẹo: bấm <kbd>/</kbd> hoặc <kbd>Ctrl K</kbd> ở bất kỳ đâu để mở tìm kiếm.</p>
        </div>
      ) : results.length === 0 ? (
        <div className="dlg-body" role="status">
          <p style={{ fontWeight: 600 }}>Không tìm thấy “{q}”.</p>
          <p className="muted small">Thử từ khóa ngắn hơn, bỏ dấu, hoặc tìm theo thuật ngữ tiếng Anh (ví dụ “B-roll”, “pitch”). Bạn cũng có thể duyệt <button className="chip" onClick={() => go('/lo-trinh')}>Lộ trình</button> hoặc <button className="chip" onClick={() => go('/so-tay/thuat-ngu')}>Thuật ngữ</button>.</p>
        </div>
      ) : (
        <ul id="search-results" className="search-results" role="listbox" aria-label={`${results.length} kết quả`}>
          {results.map((r, i) => (
            <li key={r.type + r.id} role="option" id={`sr-${i}`} aria-selected={i === active}>
              <a href={r.href} data-active={i === active} onClick={(e) => { e.preventDefault(); go(r.href) }} onMouseEnter={() => setActive(i)} tabIndex={-1}>
                <span className="result-type">{r.type}</span>
                <span>
                  <span style={{ fontWeight: 600, display: 'block' }}>{r.title}</span>
                  <span className="small muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{r.subtitle}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  )
}
