import { createContext, useContext } from 'react'

export const P2DesktopContext = createContext(false)
export function useP2Desktop() { return useContext(P2DesktopContext) }
