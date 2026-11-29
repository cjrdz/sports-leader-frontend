import { formatDayTime, formatKickoff } from './fecha.js'

const POSTPONED = /postpon|cancel|suspend|delay/i

/** `withDay`: mostrar también el día en eventos que no han empezado (F1, UFC). */
export function statusInfo(event, { withDay = false } = {}) {
  const state = event.status?.state
  const detail = event.status?.detail ?? ''

  if (POSTPONED.test(detail)) return { kind: 'off', text: traducir(detail) }
  if (state === 'in') return { kind: 'live', text: traducir(detail) || 'En vivo' }
  if (state === 'post') return { kind: 'final', text: traducir(detail) || 'Final' }
  const when = withDay ? formatDayTime(event.date) : formatKickoff(event.date)
  return { kind: 'pre', text: when || traducir(detail) }
}

// Traducción ligera de los textos más comunes que manda ESPN.
function traducir(detail) {
  return detail
    // Reloj en vivo: "4:36 - 3rd" → "3.º · 4:36", "0.0 - 4th Qtr" → "4.º · 0.0"
    .replace(/^([\d:.]+) - (\d+)(st|nd|rd|th)(?: (?:Qtr|Quarter|Period|Half))?$/i, '$2.º · $1')
    .replace(/^([\d:.]+) - (OT|\d?OT)$/i, 'TE · $1')
    .replace(/^Final\/OT$/i, 'Final (TE)')
    .replace(/^Final\/SO$/i, 'Final (penales)')
    .replace(/^Final\/(\d+)$/i, 'Final ($1 entradas)')
    .replace(/^Final$/i, 'Final')
    .replace(/^FT$/i, 'Final')
    .replace(/^Full Time$/i, 'Final')
    .replace(/^Halftime$/i, 'Medio tiempo')
    .replace(/^HT$/i, 'Medio tiempo')
    .replace(/^End of (\d+)(st|nd|rd|th) Quarter$/i, 'Fin del $1.º cuarto')
    .replace(/^End of (\d+)(st|nd|rd|th) Period$/i, 'Fin del $1.º periodo')
    .replace(/^(\d+)(st|nd|rd|th) Quarter$/i, '$1.º cuarto')
    .replace(/^Top (\d+)(st|nd|rd|th)$/i, 'Alta $1.ª')
    .replace(/^Bottom (\d+)(st|nd|rd|th)$/i, 'Baja $1.ª')
    .replace(/^Mid (\d+)(st|nd|rd|th)$/i, 'Mitad $1.ª')
    .replace(/^End (\d+)(st|nd|rd|th)$/i, 'Fin $1.ª')
    .replace(/^Postponed$/i, 'Pospuesto')
    .replace(/^Canceled$/i, 'Cancelado')
    .replace(/^Suspended$/i, 'Suspendido')
    .replace(/^Delayed$/i, 'Retrasado')
    .replace(/^Scheduled$/i, 'Programado')
}
