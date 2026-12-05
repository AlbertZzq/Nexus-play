import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

export function useP2ReturnScroll(enabled = true, historyScroll?: number) {
  const location = useLocation()
  const navigationType = useNavigationType()
  useEffect(() => {
    const y = navigationType === 'POP' ? historyScroll : (location.state as { restoreScroll?: number } | null)?.restoreScroll
    if (!enabled || (navigationType !== 'PUSH' && navigationType !== 'POP') || typeof y !== 'number' || !Number.isFinite(y) || y < 0) return
    let frame = 0
    let attempts = 0
    const restore = () => {
      const available = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - window.innerHeight
      if (available >= y || attempts++ >= 120) {
        window.scrollTo(0, y)
        return
      }
      frame = requestAnimationFrame(restore)
    }
    frame = requestAnimationFrame(restore)
    return () => cancelAnimationFrame(frame)
  }, [enabled, historyScroll, location.state, navigationType])
}
