import { useSyncExternalStore } from 'react'
import { useP2Desktop } from '../app/p2Desktop'

const query = '(min-width: 901px) and (any-pointer: fine)'
function subscribe(notify: () => void) {
  const media = window.matchMedia?.(query)
  media?.addEventListener('change', notify)
  return () => media?.removeEventListener('change', notify)
}
const matches = () => window.matchMedia?.(query).matches ?? false

export function useDesktopShowroom() {
  const p2 = useP2Desktop()
  const mouseDesktop = useSyncExternalStore(subscribe, matches, () => false)
  return p2 && mouseDesktop
}
