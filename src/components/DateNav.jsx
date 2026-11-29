import { addDays, inputToYmd, labelForDay, todayYmd, ymdToInput } from '../fecha.js'

export default function DateNav({ date, onChange }) {
  const isToday = date === todayYmd()

  return (
    <div className="date-nav">
      <button className="icon-btn" onClick={() => onChange(addDays(date, -1))} aria-label="Día anterior">
        ‹
      </button>

      <label className="date-label">
        <span>{labelForDay(date)}</span>
        <input
          type="date"
          value={ymdToInput(date)}
          onChange={(e) => e.target.value && onChange(inputToYmd(e.target.value))}
          aria-label="Elegir fecha"
        />
      </label>

      <button className="icon-btn" onClick={() => onChange(addDays(date, 1))} aria-label="Día siguiente">
        ›
      </button>

      {!isToday && (
        <button className="btn-ghost" onClick={() => onChange(todayYmd())}>
          Hoy
        </button>
      )}
    </div>
  )
}
