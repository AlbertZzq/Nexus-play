import { DesktopLinkLabels } from '../../../prototype-2/src/components/navigation/desktopLinkLabels'
import { Project2Session, project2EntryRoutes, project2FeatureRoutes } from '../../../prototype-2/src/app/Project2Routes'
import { P1Experience, P1Games, P1GameRoute, P1GuideRoute } from '../pages/P1Experience'
import { Navigate, useRoutes } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { AppShell } from '../layouts/AppShell'
import { Discover } from '../pages/Discover'
import { ReleaseHome } from '../pages/ReleaseHome'
import { GameDetails } from '../pages/GameDetails'
import { P1News } from '../pages/P1News'
import { GuideDetail } from '../pages/GuideDetail'
import { P1ReleaseCalendar } from '../pages/P1ReleaseCalendar'
import { NotFound } from '../pages/NotFound'
import { DesignProvider } from './DesignProvider'
import { GamesRedirect } from './GamesRedirect'

// eslint-disable-next-line react-refresh/only-export-components
export const appRoutes: RouteObject[] = [{ element: <Project2Session />, children: [...project2EntryRoutes, {
  element: <DesignProvider><DesktopLinkLabels.Provider value={{ internalArrow: '→', trailerLabel: 'Watch trailer' }}><AppShell /></DesktopLinkLabels.Provider></DesignProvider>,
  children: [
    ...project2FeatureRoutes,
    { path: '/mobile', element: <Navigate to="/mobile/a" replace /> },
    { index: true, element: <ReleaseHome /> },
    { path: '/games', element: <P1Games /> },
    { path: '/release-games', element: <Discover mode="games" /> },
    { path: '/release-games/:slug', element: <GameDetails /> },
    { path: '/experience', element: <P1Experience /> },
    { path: '/games/:slug', element: <P1GameRoute /> },
    { path: '/discover', element: <GamesRedirect /> },
    { path: '/platforms', element: <GamesRedirect /> },
    { path: '/deals', element: <GamesRedirect /> },
    { path: '/news', element: <P1News /> },
    { path: '/calendar', element: <P1ReleaseCalendar /> },
    { path: '/reviews', element: <Navigate to="/" replace /> },
    { path: '/guides', element: <P1GuideRoute /> },
    { path: '/guides/:guideId', element: <GuideDetail /> },
    { path: '*', element: <NotFound /> },
  ],
}] }]
export function App() {
  return useRoutes(appRoutes)
}
