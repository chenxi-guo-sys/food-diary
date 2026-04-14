import { useState } from 'react'
import './EntryDetail.css'

function formatTimestamp(ts) {
  const d = new Date(ts)
  return d.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function toDateInputValue(ts) {
  const d = new Date(ts)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function todayInputValue() {
  return toDateInputValue(Date.now())
}

export default function EntryDetail({ entry, onClose, onUpdate, onDelete }) {
  const [foodName, setFoodName] = useState(entry.foodName)
  const [note, setNote] = useState(entry.note || '')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editingDate, setEditingDate] = useState(false)
  const [dateValue, setDateValue] = useState(toDateInputValue(entry.timestamp))

  function handleDateChange(e) {
    const val = e.target.value // "YYYY-MM-DD"
    if (!val) return
    setDateValue(val)
    const orig = new Date(entry.timestamp)
    const [y, m, d] = val.split('-').map(Number)
    const updated = new Date(orig)
    updated.setFullYear(y, m - 1, d)
    onUpdate(entry.id, { timestamp: updated.getTime() })
    setEditingDate(false)
  }

  function handleSave() {
    onUpdate(entry.id, {
      foodName: foodName.trim() || 'My Meal',
      note: note.trim(),
    })
    onClose()
  }

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    onDelete(entry.id)
    onClose()
  }

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />

        <div className="detail-sticker">
          <img
            src={entry.cutoutDataUrl}
            alt={entry.foodName}
            className="sticker detail-sticker-img"
          />
        </div>

        <div className="detail-timestamp-row">
          <span className="detail-timestamp">{formatTimestamp(entry.timestamp)}</span>
          <button
            className="date-edit-btn"
            onClick={() => setEditingDate((v) => !v)}
            aria-label="Edit date"
          >
            ✏️
          </button>
        </div>

        {editingDate && (
          <input
            type="date"
            className="date-picker-input"
            value={dateValue}
            max={todayInputValue()}
            onChange={handleDateChange}
          />
        )}

        <div className="field">
          <label className="field-label">Food name</label>
          <input
            className="field-input"
            value={foodName}
            onChange={(e) => setFoodName(e.target.value)}
            placeholder="What did you eat?"
            maxLength={80}
          />
        </div>

        <div className="field">
          <label className="field-label">Note <span className="optional">(optional)</span></label>
          <textarea
            className="field-textarea"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Any thoughts about this meal..."
            rows={3}
            maxLength={240}
          />
        </div>

        <div className="detail-actions">
          <button
            className={`btn-delete ${confirmDelete ? 'confirm' : ''}`}
            onClick={handleDelete}
          >
            {confirmDelete ? 'Confirm Delete' : 'Delete'}
          </button>
          <button className="btn-save-detail" onClick={handleSave}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}
