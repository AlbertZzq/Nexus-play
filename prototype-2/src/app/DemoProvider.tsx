import { useEffect, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { demoContext, type DemoMode } from './demoContext'

const key = 'nexusplay-classroom-demo'

function readMode(value: string | null): DemoMode | null {
  return value === 'desktop' || value === 'a' || value === 'b' ? value : null
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const requested = readMode(new URLSearchParams(location.search).get('demo'))
  const [stored, setStored] = useState(() => {
    try { return readMode(sessionStorage.getItem(key)) } catch { return null }
  })
  useEffect(() => {
    if (requested) {
      queueMicrotask(() => setStored(requested))
      try { sessionStorage.setItem(key, requested) } catch { /* The current tab can still use the guide. */ }
    }
  }, [requested])

  function exit() {
    setStored(null)
    try { sessionStorage.removeItem(key) } catch { /* Keep the guide closed in this tab. */ }
    if (requested) {
      const params = new URLSearchParams(location.search)
      params.delete('demo')
      void navigate({ pathname: location.pathname, search: params.size ? '?' + params : '', hash: location.hash },
        { replace: true, state: location.state })
    }
  }

  return <demoContext.Provider value={{ mode: requested ?? stored, exit }}>{children}</demoContext.Provider>
}
