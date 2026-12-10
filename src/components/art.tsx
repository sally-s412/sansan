/** Minh họa tự vẽ, có mục đích giải thích: luồng một sản phẩm từ đề tài đến phát sóng. */
export function FlowArt() {
  const steps = ['Đề tài', 'Xác minh', 'Ghi hình', 'Dựng', 'Duyệt', 'Phát']
  return (
    <svg className="studio-art" viewBox="0 0 360 200" role="img" aria-labelledby="flowart-t flowart-d">
      <title id="flowart-t">Sơ đồ hành trình một sản phẩm</title>
      <desc id="flowart-d">Sáu khâu nối tiếp: đề tài, xác minh, ghi hình, dựng, duyệt, phát; khâu duyệt có thể trả ngược về dựng.</desc>
      <rect x="8" y="14" width="344" height="172" rx="16" fill="var(--surface)" stroke="var(--line)" />
      <rect x="8" y="14" width="344" height="28" rx="16" fill="var(--surface-2)" />
      <circle cx="28" cy="28" r="5" fill="var(--tally)" />
      <text x="40" y="32" fontSize="11" fill="var(--ink-2)" fontFamily="var(--font-mono)">REC · hồ sơ sản xuất</text>
      {steps.map((s, i) => {
        const x = 24 + i * 54
        const y = i % 2 === 0 ? 92 : 132
        return (
          <g key={s}>
            {i < steps.length - 1 && <line x1={x + 44} y1={y + 14} x2={x + 54} y2={(i + 1) % 2 === 0 ? 106 : 146} stroke="var(--line-strong)" strokeWidth="2" />}
            <rect x={x} y={y} width="44" height="28" rx="8" fill={i === 4 ? 'var(--review-soft)' : 'var(--accent-soft)'} stroke={i === 4 ? 'var(--review-line)' : 'var(--accent)'} />
            <text x={x + 22} y={y + 18} fontSize="9.5" textAnchor="middle" fill="var(--ink)" fontWeight="600">{s}</text>
          </g>
        )
      })}
      <path d="M240 134 C 230 170, 200 170, 192 160" fill="none" stroke="var(--review-line)" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#arr)" />
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--review-line)" /></marker>
      </defs>
      <text x="246" y="176" fontSize="9" fill="var(--ink-3)">trả lại để sửa</text>
      <text x="24" y="68" fontSize="12" fill="var(--ink)" fontWeight="700">Ai làm · ai phối hợp · ai duyệt</text>
    </svg>
  )
}
