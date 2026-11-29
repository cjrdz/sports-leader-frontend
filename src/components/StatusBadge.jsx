import { statusInfo } from '../status.js'

export default function StatusBadge({ event }) {
  const { kind, text } = statusInfo(event)
  return (
    <span className={`status status--${kind}`}>
      {kind === 'live' && <span className="live-dot" aria-hidden="true" />}
      {text}
    </span>
  )
}
