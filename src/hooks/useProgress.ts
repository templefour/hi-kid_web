import { useCallback, useEffect, useState } from 'react'
import { type Progress, feedKitten, loadProgress, syncWithDisk } from '@/lib/progress'

export function useProgress(): {
  progress: Progress
  setProgress: (p: Progress) => void
  feed: () => boolean
} {
  const [progress, setProgress] = useState<Progress>(loadProgress)

  // Mac app: the saved file may be newer than the web storage (or the only copy).
  useEffect(() => {
    let alive = true
    void syncWithDisk().then((fromDisk) => {
      if (alive && fromDisk) setProgress(fromDisk)
    })
    return () => {
      alive = false
    }
  }, [])

  const feed = useCallback((): boolean => {
    const { fed, progress: next } = feedKitten()
    setProgress(next)
    return fed
  }, [])

  return { progress, setProgress, feed }
}
