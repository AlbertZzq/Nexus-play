import { createContext } from 'react'

export const DesktopLinkLabels = createContext<{ internalArrow: string; trailerLabel?: string }>({
  internalArrow: '↗',
})
