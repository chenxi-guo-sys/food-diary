import { useRef, useState } from 'react'
import { compressImage, cropToSubject, addStickerBorder } from '../utils/imageUtils'
import { removeBackground, estimateCalories } from '../utils/aiService'
import './CaptureModal.css'

export default function CaptureModal({ onClose, onSave, defaultDate }) {
  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)

  const [phase, setPhase] = useState('pick') // 'pick' | 'loading' | 'preview'
  const [imageDataUrl, setImageDataUrl] = useState(null)
  const [cutoutDataUrl, setCutoutDataUrl] = useState(null)
  const [foodName, setFoodName] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleFile(file) {
    if (!file) return
    setPhase('loading')

    const compressed = await compressImage(file)
    setImageDataUrl(compressed)

    const rawCutout = await removeBackground(compressed)
    const cropped = await cropToSubject(rawCutout || compressed)
    const withBorder = await addStickerBorder(cropped)
    setCutoutDataUrl(withBorder)
    setPhase('preview')
  }

  function handleInputChange(e) {
    handleFile(e.target.files?.[0])
    // reset so same file can be picked again
    e.target.value = ''
  }

  function handleRetake() {
    setPhase('pick')
    setImageDataUrl(null)
    setCutoutDataUrl(null)
    setFoodName('')
    setNote('')
    setSaving(false)
  }

  async function handleSave() {
    if (!imageDataUrl || saving) return
    setSaving(true)
    const resolvedName = foodName.trim() || 'My Meal'
    const calories = await estimateCalories(resolvedName)
    let timestamp = Date.now()
    if (defaultDate) {
      const now = new Date()
      const base = new Date(defaultDate)
      base.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), 0)
      timestamp = base.getTime()
    }
    const entry = {
      id: crypto.randomUUID(),
      timestamp,
      imageDataUrl,
      cutoutDataUrl: cutoutDataUrl || imageDataUrl,
      foodName: resolvedName,
      note: note.trim(),
      calories,
    }
    onSave(entry)
    onClose()
  }

  return (
    <div className="capture-overlay" onClick={onClose}>
      <div className="capture-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <h2 className="sheet-title">Add a meal ✨</h2>

        {phase === 'pick' && (
          <div className="pick-actions">
            <button
              className="pick-btn"
              onClick={() => cameraInputRef.current?.click()}
            >
              <span className="pick-icon">📷</span>
              <span className="pick-label">Take Photo</span>
            </button>
            <button
              className="pick-btn"
              onClick={() => galleryInputRef.current?.click()}
            >
              <span className="pick-icon">🖼</span>
              <span className="pick-label">Choose from Library</span>
            </button>

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleInputChange}
              style={{ display: 'none' }}
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handleInputChange}
              style={{ display: 'none' }}
            />
          </div>
        )}

        {phase === 'loading' && (
          <div className="loading-state">
            <div className="spinner" />
            <p className="loading-text">Processing image...</p>
            <p className="loading-sub">Removing background ✂️</p>
          </div>
        )}

        {phase === 'preview' && (
          <div className="preview-state">
            <div className="sticker-card">
              <img
                src={cutoutDataUrl}
                alt={foodName || 'food'}
                className="sticker sticker-preview"
              />
            </div>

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
              <input
                className="field-input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Tasty! Homemade. With friends..."
                maxLength={120}
              />
            </div>

            <div className="preview-actions">
              <button className="btn-retake" onClick={handleRetake}>
                Retake
              </button>
              <button className="btn-save" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
