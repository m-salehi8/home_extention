import { useCallback, useEffect, useState } from 'react'
import { loadState, saveState, subscribeState } from '@/shared/storage'
import type { AppState } from '@/shared/types'

export function useAppState() {
  const [state, setState] = useState<AppState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    loadState()
      .then((loaded) => {
        if (!active) return
        setState(loaded)
        setError(null)
      })
      .catch(() => {
        if (!active) return
        setError('خواندن کارت‌ها انجام نشد. صفحه را دوباره باز کنید.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    const unsubscribe = subscribeState((next) => {
      if (active) setState(next)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const update = useCallback(async (updater: (current: AppState) => AppState) => {
    setState((current) => {
      if (!current) return current
      const next = updater(current)
      void saveState(next).catch(() => {
        setError('ذخیره تغییرات انجام نشد.')
      })
      return next
    })
  }, [])

  return { state, error, loading, update, setError }
}
