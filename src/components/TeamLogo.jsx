import { useState } from 'react'

export default function TeamLogo({ src, label }) {
  const [failed, setFailed] = useState(false)
  const initials = (label || '?').slice(0, 3).toUpperCase()

  if (!src || failed) {
    return (
      <span className="logo logo--fallback" aria-hidden="true">
        {initials}
      </span>
    )
  }
  return <img className="logo" src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
}
