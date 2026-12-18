// Tarihler "YYYY-AA-GG" metni olarak tutulur ve saat dilimi kayması olmasın diye UTC ile hesaplanır.
const DAY = 86_400_000

const toMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export const isIsoDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(toMs(value))

export const addDays = (iso: string, count: number) => toIso(toMs(iso) + count * DAY)

/** İki tarih arasındaki gün sayısı, iki uç dahil. */
export const dayCount = (start: string, end: string) =>
  Math.round((toMs(end) - toMs(start)) / DAY) + 1

export function today(): string {
  const now = new Date()
  return toIso(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
}

const formatter = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('tr-TR', { ...options, timeZone: 'UTC' })
  return (iso: string) => format.format(toMs(iso))
}

export const formatDay = formatter({ day: 'numeric', month: 'long', weekday: 'long' })
export const formatShort = formatter({ day: 'numeric', month: 'short' })
export const formatFull = formatter({ day: 'numeric', month: 'long', year: 'numeric' })
export const formatMonth = formatter({ month: 'long', year: 'numeric' })

export const formatRange = (start: string, end: string) =>
  start === end ? formatFull(start) : `${formatShort(start)} – ${formatFull(end)}`

export const monthStart = (iso: string) => `${iso.slice(0, 7)}-01`

export function addMonths(iso: string, count: number): string {
  const d = new Date(toMs(iso))
  return toIso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + count, 1))
}

/** Ayı kapsayan, pazartesi başlayan tam haftalar. */
export function monthGrid(month: string): string[] {
  const offset = (new Date(toMs(month)).getUTCDay() + 6) % 7
  const length = dayCount(month, addDays(addMonths(month, 1), -1))
  const cells = Math.ceil((offset + length) / 7) * 7
  return Array.from({ length: cells }, (_, i) => addDays(month, i - offset))
}
