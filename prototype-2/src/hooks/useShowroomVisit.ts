import { useCallback, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { p2ById } from '../data/p2Catalog'
import type { CameraView } from '../components/showroom/cameraCommand'
import { rememberP2Return } from '../utils/p2ReturnContext'
import { useP2ReturnScroll } from './useP2ReturnScroll'

type Origin = 'home' | 'showroom'
type Visit = { origin: Origin; game: string; view: CameraView | null; scrollY: number }
const returnPath = (origin: Origin, game: string) => origin === 'home'
  ? '/?' + new URLSearchParams({ showroomGame: game }) : '/showroom?' + new URLSearchParams({ game })

export function useShowroomVisit(origin: Origin, enabled: boolean) {
  const location = useLocation()
  const navigate = useNavigate()
  const readViewRef = useRef<(() => CameraView | null) | null>(null)
  // Browser Back restores the originating history entry. The detail page's Back link
  // creates a new entry and passes the same snapshot in React Router state.
  const entry = window.history.state
  const record: Visit | undefined = ((entry?.key ?? 'default') === location.key ? entry?.nexusplayShowroom : undefined)
    ?? location.state?.showroomVisit
  const restored = enabled && record?.origin === origin && p2ById.has(record.game) ? record : undefined
  const urlId = new URLSearchParams(location.search).get(origin === 'home' ? 'showroomGame' : 'game')
  useP2ReturnScroll(enabled, restored?.scrollY)

  const remember = useCallback((gameId: string) => {
    if (!enabled || !p2ById.has(gameId)) return
    const visit: Visit = { origin, game: gameId, view: readViewRef.current?.() ?? null, scrollY: window.scrollY }
    window.history.replaceState({ ...window.history.state, nexusplayShowroom: visit }, '')
    return visit
  }, [enabled, origin])

  const openDetails = useCallback((id: string) => {
    const game = p2ById.get(id)
    const visit = remember(id)
    if (!game || !visit) return
    const returnTo = returnPath(origin, id)
    rememberP2Return(id, returnTo, visit.scrollY)
    void navigate('/games/' + game.slug + '?' + new URLSearchParams({ returnTo }),
      { state: { showroomVisit: visit, scrollY: visit.scrollY } })
  }, [navigate, origin, remember])

  return {
    initialGame: restored?.game ?? (enabled && urlId && p2ById.has(urlId) ? urlId : null),
    initialView: restored?.view ?? null, readViewRef, remember, openDetails,
  }
}
