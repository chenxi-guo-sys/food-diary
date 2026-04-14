import { useState, useCallback } from 'react'

const STORAGE_KEY = 'food_diary_entries'

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

export function useEntries() {
  const [entries, setEntries] = useState(loadEntries)

  const addEntry = useCallback((entry) => {
    setEntries((prev) => {
      const next = [entry, ...prev]
      saveEntries(next)
      return next
    })
  }, [])

  const updateEntry = useCallback((id, changes) => {
    setEntries((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...changes } : e))
      saveEntries(next)
      return next
    })
  }, [])

  const deleteEntry = useCallback((id) => {
    setEntries((prev) => {
      const next = prev.filter((e) => e.id !== id)
      saveEntries(next)
      return next
    })
  }, [])

  return { entries, addEntry, updateEntry, deleteEntry }
}
