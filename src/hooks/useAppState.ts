import { useCallback, useEffect, useState } from 'react'
import { loadState, updateState, subscribeState } from '@/shared/storage'
import type { AppState } from '@/shared/types'

export function useAppState() {
  const [state, setState] = useState<AppState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    let pending: Partial<AppState> = {}
    let ready = false
    const unsubscribe = subscribeState((patch) => {
      if (!active) return
      if (!ready) pending = { ...pending, ...patch }
      else setState((current) => current && { ...current, ...patch })
    })
    loadState()
      .then((loaded) => {
        if (!active) return
        ready = true
        setState({ ...loaded, ...pending })
        pending = {}
        setError(null)
      })
      .catch(() => {
        if (!active) return
        setError('لینک‌ها باز نشدن. صفحه رو دوباره بارگذاری کن.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const update = useCallback(async (updater: (current: AppState) => AppState) => {
    try {
      await updateState(updater)
      setError(null)
      return true
    } catch {
      setError('ذخیره نشد. فضای مرورگر را بررسی کن و دوباره تلاش کن.')
      return false
    }
  }, [])

  return { state, error, loading, update, setError }
}
