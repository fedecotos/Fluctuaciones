import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'utilization_tracker_v1'

export function useStorage() {
  const [data, setData] = useState(null)
  const [meta, setMeta] = useState(null)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        setData(parsed.data)
        setMeta(parsed.meta)
      }
    } catch (e) {
      console.warn('Failed to load stored data:', e)
    }
  }, [])

  const save = useCallback((newData, fileName) => {
    try {
      const meta = {
        fileName,
        uploadedAt: new Date().toISOString(),
        resourceCount: newData.resources?.length || 0,
        weekCount: newData.weeks?.length || 0,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: newData, meta }))
      setData(newData)
      setMeta(meta)
    } catch (e) {
      // localStorage might be full
      console.warn('Failed to save to localStorage:', e)
      setData(newData)
      setMeta({ fileName, uploadedAt: new Date().toISOString() })
    }
  }, [])

  const clear = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setData(null)
    setMeta(null)
  }, [])

  return { data, meta, save, clear }
}
