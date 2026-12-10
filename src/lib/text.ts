/** Chuẩn hóa tiếng Việt để tìm kiếm không dấu: bỏ dấu, đ→d, chữ thường, gộp khoảng trắng. */
export function fold(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

export const nowIso = () => new Date().toISOString()

export function formatDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

export const formatVnd = (n: number) => `${new Intl.NumberFormat('vi-VN').format(Math.round(n))} ₫`

/** Phân tích số tiền nhập tay: "1.500.000", "1500000", "1,5tr" không hỗ trợ → null. */
export function parseMoney(input: string): number | null {
  const s = input.trim().replace(/[.\s₫đ]/gi, '').replace(/,/g, '')
  if (!s) return null
  if (!/^\d{1,13}$/.test(s)) return null
  return Number(s)
}
