import { useState } from 'react'
import EntryDetail from './EntryDetail'
import './Timeline.css'

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

function getDateLabel(ts) {
  const date = new Date(ts)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  const dateStr = date.toDateString()
  if (dateStr === today.toDateString()) return 'Today'
  if (dateStr === yesterday.toDateString()) return 'Yesterday'
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function groupByDay(entries) {
  const groups = []
  const map = new Map()

  for (const entry of entries) {
    const key = new Date(entry.timestamp).toDateString()
    if (!map.has(key)) {
      const group = { label: getDateLabel(entry.timestamp), entries: [] }
      map.set(key, group)
      groups.push(group)
    }
    map.get(key).entries.push(entry)
  }

  return groups
}

/** Deterministic rotation -3..+3 deg from entry id */
function stickerRotation(id) {
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) & 0xffffffff
  }
  const normalized = ((hash >>> 0) % 1000) / 1000
  return (normalized - 0.5) * 6
}

export default function Timeline({ entries, onUpdate, onDelete }) {
  const [selectedEntry, setSelectedEntry] = useState(null)
  const [wobbling, setWobbling] = useState(null)
  const [menuOpenId, setMenuOpenId] = useState(null)

  const groups = groupByDay(entries)

  function handleStickerClick(entry, e) {
    e.stopPropagation()
    setWobbling(entry.id)
    setTimeout(() => setWobbling(null), 600)
  }

  function handleMenuToggle(id, e) {
    e.stopPropagation()
    setMenuOpenId(menuOpenId === id ? null : id)
  }

  function handleEdit(entry) {
    setMenuOpenId(null)
    setSelectedEntry(entry)
  }

  function handleDeleteFromMenu(id) {
    setMenuOpenId(null)
    onDelete(id)
  }

  if (entries.length === 0) {
    return (
      <div className="timeline-empty">
        <div className="empty-icon">🍽️</div>
        <p className="empty-text">Tap 📷 to log your first meal</p>
      </div>
    )
  }

  return (
    <>
      <div className="timeline" onClick={() => setMenuOpenId(null)}>
        {groups.map((group) => {
          const dayCalories = group.entries.reduce(
            (sum, e) => (e.calories != null ? sum + e.calories : sum),
            0,
          )
          const hasAnyCalories = group.entries.some((e) => e.calories != null)

          return (
            <div key={group.label} className="timeline-group">
              <div className="date-label">{group.label}</div>

              <div className="group-entries">
                {group.entries.map((entry) => (
                  <div key={entry.id} className="timeline-row">
                    <div className="row-left">
                      <span className="entry-time">{formatTime(entry.timestamp)}</span>
                    </div>

                    <div className="row-dot-col">
                      <div className="line-dot" />
                    </div>

                    <div className="row-right">
                      <div className="entry-card">
                        <div className="entry-img-wrap">
                          <img
                            src={entry.cutoutDataUrl}
                            alt={entry.foodName}
                            className={`sticker ${wobbling === entry.id ? 'wobble' : ''}`}
                            style={{ transform: `rotate(${stickerRotation(entry.id)}deg)` }}
                            onClick={(e) => handleStickerClick(entry, e)}
                          />
                        </div>

                        <div className="entry-content">
                          <p className="entry-name">{entry.foodName}</p>
                          {entry.note && <p className="entry-note">{entry.note}</p>}
                          {entry.calories != null && (
                            <p className="entry-calories">~{entry.calories.toLocaleString()} kcal</p>
                          )}
                        </div>

                        <button
                          className="menu-btn"
                          onClick={(e) => handleMenuToggle(entry.id, e)}
                          aria-label="Options"
                        >
                          ···
                        </button>

                        {menuOpenId === entry.id && (
                          <div className="entry-menu">
                            <button onClick={() => handleEdit(entry)}>Edit</button>
                            <button
                              className="menu-delete"
                              onClick={() => handleDeleteFromMenu(entry.id)}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {hasAnyCalories && (
                <div className="day-total">
                  {group.label} total: {dayCalories.toLocaleString()} kcal
                </div>
              )}
            </div>
          )
        })}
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
