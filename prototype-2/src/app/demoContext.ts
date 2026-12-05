import { createContext, useContext } from 'react'

export type DemoMode = 'desktop' | 'a' | 'b'
export const demoContext = createContext<{ mode: DemoMode | null; exit(): void }>({ mode: null, exit() {} })
export const useDemo = () => useContext(demoContext)
