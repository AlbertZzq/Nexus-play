import { lazy, Suspense, useLayoutEffect, useState } from 'react'
import { Navigate, Outlet, useParams } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { P2Demo } from '../pages/P2Demo'
import { DemoProvider } from './DemoProvider'

import { CompareProvider } from '../components/compare/CompareProvider'
import { P2Compare } from '../pages/P2Compare'
import { LibraryProvider } from '../components/library/LibraryProvider'
import { P2Library } from '../pages/P2Library'
import { P2Study, P2StudyResults } from '../pages/P2Study'
import { P2Recommendations } from '../pages/P2Recommendations'

import { readSession, recordStudyAction, studyCompareKey, studyPath, studyTasks, type StudyAction } from '../utils/p2Study'

const MobileApp = lazy(() => import('../mobile/MobileApp').then(module => ({ default: module.MobileApp })))
const P2Controller = lazy(() => import('../pages/P2Controller'))
const P2Showroom = lazy(() => import('../pages/P2Showroom'))

function StudyMobile() {
  const { design } = useParams()
  const session = readSession()
  const [storageError, setStorageError] = useState(false)
  const [saved, setSaved] = useState(false)
  const task = studyTasks.find(item => item.id === session?.run?.task)
  useLayoutEffect(() => {
    function record(event: Event) {
      const action = (event as CustomEvent<StudyAction>).detail
      if (action && readSession()?.design === design) {
        try {
          if (readSession()?.run) {
            recordStudyAction(action)
            if (!readSession()?.run) setSaved(true)
          }
        } catch { setStorageError(true) }
      }
    }
    window.addEventListener('nexusplay:study-action', record)
    return () => window.removeEventListener('nexusplay:study-action', record)
  }, [design])
  if (!session || session.design !== design) return <Navigate to={studyPath} replace />
  const key = studyCompareKey(session)
  return <CompareProvider key={key} studyKey={key}>
    {storageError && <p role="alert">Study results could not be saved. Check browser storage before continuing.</p>}
    <Suspense fallback={<p role="status">Loading mobile NexusPlay…</p>}><MobileApp study taskPrompt={saved ? 'Task outcome saved. Return to the study for the next step.' : task?.prompt ?? 'Return to the study to continue.'} /></Suspense>
  </CompareProvider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const project2EntryRoutes: RouteObject[] = [
  { path: '/mobile/:design/*', element: <Suspense fallback={<p role="status">Loading mobile NexusPlay…</p>}><MobileApp /></Suspense> },
  { path: studyPath + '/mobile/:design/*', element: <StudyMobile /> },
  { path: '/controller', element: <Suspense fallback={<p role="status">Loading Controller…</p>}><P2Controller /></Suspense> },
]

// eslint-disable-next-line react-refresh/only-export-components
export const project2FeatureRoutes: RouteObject[] = [
  { path: '/demo', element: <P2Demo /> },
  { path: '/compare', element: <P2Compare /> },
  { path: '/library', element: <P2Library /> },
  { path: studyPath, element: <P2Study /> },
  { path: studyPath + '/results', element: <P2StudyResults /> },
  { path: '/study', element: <Navigate to={studyPath} replace /> },
  { path: '/study/results', element: <Navigate to={studyPath + '/results'} replace /> },
  { path: '/recommendations', element: <P2Recommendations /> },
  { path: '/showroom', element: <Suspense fallback={<p role="status">Loading Showroom…</p>}><P2Showroom /></Suspense> },
]

export function Project2Session() {
  return <CompareProvider><LibraryProvider><DemoProvider><Outlet /></DemoProvider></LibraryProvider></CompareProvider>
}
