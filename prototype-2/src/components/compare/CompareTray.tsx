import { useLocation, useNavigate } from 'react-router-dom'
import { useP2Desktop } from '../../app/p2Desktop'
import { compareFrom, rememberP2Return } from '../../utils/p2ReturnContext'
import { p2ById } from '../../data/p2Catalog'
import { LocalImage } from '../common/LocalImage'
import { useCompare } from './compareContext'

export function CompareTray() {
  const { ids, remove, clear } = useCompare()
  const desktop = useP2Desktop()
  const location = useLocation()
  const navigate = useNavigate()
  if (!ids.length) return null

  return <aside className="p2-compare-tray" aria-label="Compare tray">
    <strong aria-live="polite">Compare · {ids.length}/3</strong>
    <div className="p2-tray-games">{ids.map(id => {
      const game = p2ById.get(id)!
      return <div className="p2-tray-game" key={id}>
        <LocalImage media={game.cover} />
        <span title={game.title}>{game.title}</span>
        <button type="button" aria-label={'Remove ' + game.title} onClick={() => remove(id)}>×</button>
      </div>
    })}</div>
    <div className="p2-tray-actions">
      <button type="button" onClick={clear}>Clear all</button>
      <button type="button" disabled={ids.length < 2} onClick={() => {
        const fromGames = location.pathname + location.search
        const fromCatalogue = desktop && location.pathname === '/games'
        if (fromCatalogue) rememberP2Return('compare', fromGames, window.scrollY)
        void navigate(fromCatalogue ? compareFrom(fromGames) : '/compare', { state: { fromGames, scrollY: window.scrollY } })
      }}>Compare games</button>
    </div>
  </aside>
}
