import { useState } from 'react'
import EntryDetail from './EntryDetail'
import './Calendar.css'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/** Deterministic rotation from entry id */
function seedRotation(id) {
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) & 0xffffffff
  }
  const normalized = ((hash >>> 0) % 1000) / 1000 // 0..1
  return (normalized - 0.5) * 20 // -10deg .. +10deg
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export default function Calendar({ entries, onUpdate, onDelete, onDateClick }) {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [expandedDay, setExpandedDay] = useState(null)
  const [selectedEntry, setSelectedEntry] = useState(null)

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
    setExpandedDay(null)
  }

  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
    setExpandedDay(null)
  }

  // Build calendar grid
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  // Group entries by day key "YYYY-MM-DD"
  const byDay = {}
  for (const entry of entries) {
    const d = new Date(entry.timestamp)
    if (d.getFullYear() === year && d.getMonth() === month) {
      const key = d.getDate()
      if (!byDay[key]) byDay[key] = []
      byDay[key].push(entry)
    }
  }

  function handleDayClick(day) {
    if (!day) return
    if (!byDay[day]) {
      // Empty day — open capture modal for this date
      onDateClick?.(new Date(year, month, day))
      return
    }
    setExpandedDay(expandedDay === day ? null : day)
  }

  const isToday = (day) =>
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear()

  return (
    <>
      <div className="calendar">
        {/* Month nav */}
        <div className="cal-header">
          <button className="cal-nav" onClick={prevMonth}>‹</button>
          <h2 className="cal-title">{MONTHS[month]} {year}</h2>
          <button className="cal-nav" onClick={nextMonth}>›</button>
        </div>

        {/* Day-of-week headers */}
        <div className="cal-days-header">
          {DAYS.map(d => <span key={d} className="cal-dow">{d}</span>)}
        </div>

        {/* Grid */}
        <div className="cal-grid">
          {cells.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} className="cal-cell empty" />

            const dayEntries = byDay[day] || []
            const hasEntries = dayEntries.length > 0

            return (
              <div
                key={day}
                className={`cal-cell ${hasEntries ? 'has-entries' : ''} ${isToday(day) ? 'today' : ''} ${expandedDay === day ? 'expanded' : ''}`}
                onClick={() => handleDayClick(day)}
              >
                <span className="cal-day-num">{day}</span>
                {hasEntries && (
                  <img
                    src={dayEntries[0].cutoutDataUrl}
                    alt={dayEntries[0].foodName}
                    className="cal-cell-img"
                  />
                )}
                {dayEntries.length > 1 && (
                  <span className="cal-count-badge">{dayEntries.length}</span>
                )}
              </div>
            )
          })}
        </div>

        {/* Expanded day panel */}
        {expandedDay && byDay[expandedDay] && (
          <div className="day-panel">
            <div className="day-panel-title">
              <span>{MONTHS[month]} {expandedDay}</span>
              <button
                className="day-panel-add-btn"
                onClick={() => onDateClick?.(new Date(year, month, expandedDay))}
                aria-label="Add meal for this day"
              >
                +
              </button>
            </div>
            <div className="day-panel-entries">
              {byDay[expandedDay].map(entry => (
                <div
                  key={entry.id}
                  className="day-panel-row"
                  onClick={() => setSelectedEntry(entry)}
                >
                  <img
                    src={entry.cutoutDataUrl}
                    alt={entry.foodName}
                    className="sticker day-panel-sticker"
                  />
                  <div className="day-panel-info">
                    <p className="day-panel-name">{entry.foodName}</p>
                    <p className="day-panel-time">{formatTime(entry.timestamp)}</p>
                  </div>
                  <span className="day-panel-arrow">›</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {selectedEntry && (
        <EntryDetail
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      )}
    </>
  )
}
