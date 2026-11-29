import { statusInfo } from '../status.js'

export default function StatusBadge({ event, withDay = false }) {
  const { kind, text } = statusInfo(event, { withDay })
  return (
    <span className={`status status--${kind}`}>
      {kind === 'live' && <span className="live-dot" aria-hidden="true" />}
      {text}
    </span>
  )
}
