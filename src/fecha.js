// Utilidades de fecha. El servidor recibe fechas como YYYYMMDD.

export function toYmd(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}${m}${d}`
}

export function fromYmd(ymd) {
  return new Date(Number(ymd.slice(0, 4)), Number(ymd.slice(4, 6)) - 1, Number(ymd.slice(6, 8)))
}

export function todayYmd() {
  return toYmd(new Date())
}

export function addDays(ymd, n) {
  const d = fromYmd(ymd)
  d.setDate(d.getDate() + n)
  return toYmd(d)
}

/** "2026-11-26" <-> "20261126" para el <input type="date"> */
export const ymdToInput = (ymd) => `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}`
export const inputToYmd = (value) => value.replaceAll('-', '')

const dayFmt = new Intl.DateTimeFormat('es-SV', { weekday: 'long', day: 'numeric', month: 'long' })
const timeFmt = new Intl.DateTimeFormat('es-SV', { hour: 'numeric', minute: '2-digit' })

export function labelForDay(ymd) {
  const today = todayYmd()
  if (ymd === today) return 'Hoy'
  if (ymd === addDays(today, -1)) return 'Ayer'
  if (ymd === addDays(today, 1)) return 'Mañana'
  const text = dayFmt.format(fromYmd(ymd))
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Hora local del usuario para un ISO como "2026-10-06T23:00Z" */
export function formatKickoff(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : timeFmt.format(d)
}

const weekdayFmt = new Intl.DateTimeFormat('es-SV', { weekday: 'short', day: 'numeric' })

/**
 * Día y hora: "sáb 28 · 10:00 a. m.", o solo la hora si es hoy.
 * Para eventos de varios días (sesiones de F1, carteleras de UFC).
 */
export function formatDayTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  if (toYmd(d) === todayYmd()) return `Hoy · ${timeFmt.format(d)}`
  return `${weekdayFmt.format(d).replace('.', '')} · ${timeFmt.format(d)}`
}

export function secondsAgo(ts) {
  if (!ts) return null
  return Math.max(0, Math.round((Date.now() - ts) / 1000))
}
