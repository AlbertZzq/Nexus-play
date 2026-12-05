import { Link, useLocation } from 'react-router-dom'
import { useDemo } from '../../app/demoContext'
import '../../styles/p2-demo.css'

const steps = [
  { label: 'Home', path: '/', mobile: '', tip: 'Show the featured games and open Discover or Games.' },
  { label: 'Games', path: '/games', mobile: '/discover', tip: 'Search for Elden Ring or try a genre and platform filter.' },
  { label: 'Details', path: '/games/elden-ring', mobile: '/discover/game/elden-ring', tip: 'Show the media gallery, rating sources and platform-specific price. Add this game to Compare.' },
  { label: 'Compare', path: '/compare', mobile: '/compare', tip: 'Add a second title and compare features, platforms and CAD prices.' },
  { label: 'Recommendations', path: '/recommendations', tip: 'Choose a platform and budget, then save one recommendation to your wishlist.' },
  { label: 'Dashboard', path: '/library', tip: 'Find the saved title in My Library and show the status controls.' },
  { label: '3D Showroom', path: '/showroom', tip: 'Keep this tab open. On the phone, open the link in the pairing panel or enter the displayed code.' },
  { label: 'Mobile Controller', path: '/controller', mobile: '/controller', tip: 'Connect, switch games, drag to rotate, zoom and reset. End the demonstration by unpairing.' },
] as const

export function DemoGuide() {
  const { mode, exit } = useDemo()
  const { pathname } = useLocation()
  if (!mode || pathname === '/demo') return null

  const mobileBase = mode === 'desktop' ? null : '/mobile/' + mode
  const current = steps.findIndex(step => step.path === pathname ||
    ('mobile' in step && /^\/mobile\/[ab]$/.test(pathname.slice(0, 9)) && pathname.slice(9) === step.mobile) ||
    (step.label === 'Details' && /^(?:\/games\/|\/mobile\/[ab]\/discover\/game\/)[^/]+$/.test(pathname)))

  function destination(index: number) {
    const step = steps[index]
    const target = mobileBase && 'mobile' in step ? mobileBase + step.mobile : step.path
    return target + (index === 7 ? '?demo=' + mode : '')
  }

  function opensPhone(index: number) {
    return index === 7 && pathname === '/showroom' ? '_blank' : undefined
  }

  return <nav className="p2-demo-guide" aria-label="Classroom demo steps">
    <div className="p2-demo-head">
      <strong>Classroom Demo</strong>
      {current >= 0 && <span aria-label={'Step ' + (current + 1) + ' of ' + steps.length}>{current + 1} / {steps.length}</span>}
      <button type="button" onClick={exit}>Exit demo</button>
    </div>
    <ol>{steps.map((step, index) => <li key={step.path}>
      <Link to={destination(index)} target={opensPhone(index)} rel={opensPhone(index) ? 'noopener' : undefined}
        aria-current={current === index ? 'step' : undefined}>{step.label}</Link>
    </li>)}</ol>
    <p>{steps[current]?.tip ?? 'Choose a step to continue the guided tour.'}</p>
    <div className="p2-demo-actions">
      {current > 0 && <Link to={destination(current - 1)}>Previous: {steps[current - 1].label}</Link>}
      {current < steps.length - 1 && <Link to={destination(current + 1)} target={opensPhone(current + 1)}
        rel={opensPhone(current + 1) ? 'noopener' : undefined}>Next: {steps[current + 1].label}</Link>}
    </div>
  </nav>
}
