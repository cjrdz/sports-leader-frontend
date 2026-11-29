import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Fila con desplazamiento horizontal que se puede usar con mouse:
 * - flechas ‹ › en los bordes cuando hay más contenido para ese lado
 * - la rueda del mouse (vertical) mueve la fila hacia los lados
 * - el elemento activo (`.is-active`) se centra solo al cambiar
 * En el celular se sigue deslizando con el dedo como antes.
 */
export default function ScrollRow({ className, children, label, role, activeKey }) {
  const ref = useRef(null)
  const [edges, setEdges] = useState({ left: false, right: false })

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    setEdges({
      left: el.scrollLeft > 2,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
    })
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    // La rueda vertical se convierte en desplazamiento horizontal solo si la
    // fila tiene para dónde moverse; si no, la página hace scroll normal.
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const max = el.scrollWidth - el.clientWidth
      if (max <= 0) return
      const next = Math.max(0, Math.min(max, el.scrollLeft + e.deltaY))
      if (next === el.scrollLeft) return
      e.preventDefault()
      el.scrollLeft = next
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      ro.disconnect()
      el.removeEventListener('wheel', onWheel)
    }
  }, [update])

  // Al cambiar de deporte o liga, el botón activo queda a la vista. (El
  // contenido cambia sin que cambie el tamaño de la fila: se recalculan las flechas.)
  useEffect(() => {
    const el = ref.current
    update()
    const active = el?.querySelector('.is-active')
    if (!el || !active) return
    const target = active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2
    el.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
  }, [activeKey, update])

  const scrollBy = (dir) => {
    const el = ref.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: 'smooth' })
  }

  return (
    <div className={`scroll-row ${edges.left ? 'has-left' : ''} ${edges.right ? 'has-right' : ''}`}>
      {edges.left && (
        <button className="scroll-arrow scroll-arrow--left" onClick={() => scrollBy(-1)} aria-label="Ver anteriores" tabIndex={-1}>
          ‹
        </button>
      )}
      <div ref={ref} className={className} role={role} aria-label={label} onScroll={update}>
        {children}
      </div>
      {edges.right && (
        <button className="scroll-arrow scroll-arrow--right" onClick={() => scrollBy(1)} aria-label="Ver más" tabIndex={-1}>
          ›
        </button>
      )}
    </div>
  )
}
