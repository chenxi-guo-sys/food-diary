import { useState } from 'react'
import { useEntries } from './hooks/useEntries'
import BottomNav from './components/BottomNav'
import Timeline from './components/Timeline'
import Calendar from './components/Calendar'
import CaptureModal from './components/CaptureModal'
import './App.css'

const STAT_MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]

const CARD_COLORS = ['#F2C4C4','#C4C4F2','#C4D9B0','#F2DDB0','#B0D9D9','#E8C4E8']

function stickerRotation(id) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) & 0xffffffff
  return (((hash >>> 0) % 1000) / 1000 - 0.5) * 6
}

function calculateStreak(entries) {
  const days = new Set(entries.map(e => new Date(e.timestamp).toDateString()))
  let streak = 0
  const d = new Date()
  while (days.has(d.toDateString())) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

function StatsView({ entries }) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  // Group entries for this month by day-of-month
  const byDay = {}
  for (const e of entries) {
    const d = new Date(e.timestamp)
    if (d.getFullYear() === year && d.getMonth() === month) {
      const key = d.getDate()
      if (!byDay[key]) byDay[key] = []
      byDay[key].push(e)
    }
  }
  const days = Object.keys(byDay).map(Number).sort((a, b) => b - a)

  const streak = calculateStreak(entries)

  return (
    <div className="stats-view">
      {/* Month navigation */}
      <div className="stats-month-nav">
        <button className="stats-nav-btn" onClick={prevMonth}>‹</button>
        <h2 className="stats-month-title">{STAT_MONTHS[month]} {year}</h2>
        <button className="stats-nav-btn" onClick={nextMonth}>›</button>
      </div>

      {/* Summary pills */}
      <div className="stats-pills">
        <span className="stats-pill">🔥 {streak} day streak</span>
        <span className="stats-pill">🍽 {entries.length} meals total</span>
      </div>

      {/* Day cards */}
      {days.length === 0 ? (
        <div className="stats-empty">
          <div className="empty-icon">📊</div>
          <p>No meals logged this month</p>
        </div>
      ) : (
        <div className="stats-cards">
          {days.map((day, idx) => {
            const dayEntries = byDay[day]
            const color = CARD_COLORS[idx % CARD_COLORS.length]
            const dateLabel = new Date(year, month, day).toLocaleDateString('en-US', {
              month: 'short', day: 'numeric',
            })
            return (
              <div key={day} className="day-card" style={{ background: color }}>
                <div className="day-card-header">
                  <p className="day-card-date">{dateLabel}</p>
                  <p className="day-card-count">
                    {dayEntries.length} meal{dayEntries.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="day-card-stickers">
                  {dayEntries.map(entry => (
                    <img
                      key={entry.id}
                      src={entry.cutoutDataUrl}
                      alt={entry.foodName}
                      className="sticker day-card-sticker"
                      style={{ transform: `rotate(${stickerRotation(entry.id)}deg)` }}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function App() {
  const { entries, addEntry, updateEntry, deleteEntry } = useEntries()
  const [activeTab, setActiveTab] = useState('home')
  const [view, setView] = useState('timeline') // 'timeline' | 'calendar'
  const [captureDate, setCaptureDate] = useState(null)

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="app-header">
        <div className="header-brand">
          <h1 className="header-title">Camera Eat First</h1>
          <p className="header-sub">your daily bites ✨</p>
        </div>

        {activeTab === 'home' && (
          <div className="view-toggle">
            <button
              className={`toggle-btn ${view === 'timeline' ? 'active' : ''}`}
              onClick={() => setView('timeline')}
            >
              Timeline
            </button>
            <button
              className={`toggle-btn ${view === 'calendar' ? 'active' : ''}`}
              onClick={() => setView('calendar')}
            >
              Calendar
            </button>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="app-main">
        {activeTab === 'home' ? (
          view === 'timeline' ? (
            <Timeline
              entries={entries}
              onUpdate={updateEntry}
              onDelete={deleteEntry}
            />
          ) : (
            <Calendar
              entries={entries}
              onUpdate={updateEntry}
              onDelete={deleteEntry}
              onDateClick={(date) => setCaptureDate(date)}
            />
          )
        ) : (
          <StatsView entries={entries} />
        )}
      </main>

      {/* FAB */}
      <button
        className="fab"
        onClick={() => setCaptureDate(new Date())}
        aria-label="Add meal"
      >
        📷
      </button>

      {/* Bottom nav */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Capture modal */}
      {captureDate !== null && (
        <CaptureModal
          onClose={() => setCaptureDate(null)}
          onSave={addEntry}
          defaultDate={captureDate}
        />
      )}
    </div>
  )
}
