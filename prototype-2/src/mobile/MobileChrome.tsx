import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

const glyphs = {
  Home: 'm3 10 9-7 9 7v10H15v-6H9v6H3z',
  Discover: 'M15.5 10a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0zm-1.2 4.2 6.2 6.2',
  Compare: 'M3 5h7v14H3zM14 5h7v14h-7z',
  Controller: 'M7 7h10c3 0 4 3 5 9 .3 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.3 1-4-2 1-6 2-9 5-9zm0 3v4m-2-2h4m7-1h.1m2 2h.1',
  menu: 'M4 7h16M8 12h12M4 17h16',
  close: 'm6 6 12 12M18 6 6 18',
  filter: 'M3 7h9m4 0h5M3 17h4m4 0h10M12 4v6M8 14v6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
}
export function PhoneIcon({ name }: { name: keyof typeof glyphs }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={glyphs[name]} /></svg>
}

export function MobileMasthead({ base, design, study }: { base: string; design: 'a' | 'b'; study: boolean }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const header = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) { if (!header.current?.contains(event.target as Node)) setOpen(false) }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', escape) }
  }, [open])
  return <header className="np-mobile-header" ref={header} onBlur={event => {
    if (event.relatedTarget && !header.current?.contains(event.relatedTarget as Node)) setOpen(false)
  }}>
    <Link to={base} className="np-mobile-brand" aria-label="NexusPlay home" onClick={() => setOpen(false)}>
      <svg viewBox="0 0 36 36" width="34" height="34" aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="currentColor"/><path d="m7 26 5-16h4l5 10 3-10h5l-5 16h-4l-5-10-3 10z" fill="var(--brand-ink)"/>
      </svg>
      NexusPlay<span className="np-edition">{design === 'a' ? 'Journal' : 'Store'}</span>
    </Link>
    {!study && <button className="np-site-trigger" type="button" aria-label="Site menu" ref={trigger} aria-controls={id} aria-expanded={open} onClick={() => setOpen(!open)}>
      <PhoneIcon name={open ? 'close' : 'menu'} />
    </button>}
    {open && <nav id={id} className="np-site-menu" aria-label="Site menu" onClick={() => setOpen(false)}>
      <p>Across NexusPlay</p>
      <Link to="/recommendations">Recommendations <span aria-hidden="true">→</span></Link>
      <Link to="/library">My Library <span aria-hidden="true">→</span></Link>
      <Link to="/showroom">3D Showroom <span aria-hidden="true">→</span></Link>
      <p>Other views</p>
      <Link to={'/mobile/' + (design === 'a' ? 'b' : 'a')}>{design === 'a' ? 'Store · Design B' : 'Journal · Design A'}</Link>
      <Link to="/">Desktop site</Link><Link to="/demo">Classroom Demo</Link>
    </nav>}
  </header>
}

const destinations = [
  ['Home', ''], ['Discover', '/discover'], ['Compare', '/compare'], ['Controller', '/controller'],
] as const
export function MobileDock({ base, browseSearch, count }: { base: string; browseSearch: string; count: number }) {
  return <nav className="np-mobile-nav" aria-label="Mobile navigation">
    {destinations.map(([name, route]) => <NavLink key={name} to={base + route + (name === 'Discover' || name === 'Compare' ? browseSearch : '')} end={!route} aria-label={name}>
      <span className="np-nav-symbol"><PhoneIcon name={name} />{name === 'Compare' && count > 0 && <b aria-hidden="true">{count}</b>}</span>
      {name}
    </NavLink>)}
  </nav>
}
