/** Sóng phát thanh trang trí trong ô "Việc tiếp theo" — điểm nhấn duy nhất của trang. */
export function OnAir() {
  return (
    <svg className="x-onair" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="120" cy="120" r="22" fill="var(--pop)" />
      <path d="M78 120a42 42 0 0 1 42-42" stroke="var(--sun)" strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d="M44 120a76 76 0 0 1 76-76" stroke="var(--accent)" strokeOpacity=".55" strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d="M10 120A110 110 0 0 1 120 10" stroke="var(--accent)" strokeOpacity=".22" strokeWidth="14" strokeLinecap="round" fill="none" />
    </svg>
  )
}
