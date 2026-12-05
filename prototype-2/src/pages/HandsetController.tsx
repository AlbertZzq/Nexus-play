import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LocalImage } from '../components/common/LocalImage'
import { DemoGuide } from '../components/navigation/DemoGuide'
import type { CameraCommand, CameraView } from '../components/showroom/cameraCommand'
import type { P2Game } from '../data/p2Catalog'
import './handsetController.css'

export type ControllerStatus = 'idle' | 'pairing' | 'paired' | 'reconnecting' | 'unavailable' | 'unpairing' | 'disconnected' | 'rejected'

const labels: Record<ControllerStatus, string> = {
  idle: 'Not paired', pairing: 'Connecting', paired: 'Connected', reconnecting: 'Connection lost',
  unavailable: 'Pairing unavailable', unpairing: 'Disconnecting', disconnected: 'Disconnected', rejected: 'Pairing declined',
}

function DeviceLink() {
  return <svg className="hc-devices" viewBox="0 0 100 56" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="7" width="56" height="35" rx="4"/><path d="M4 35h54M24 49h16m-8-7v7"/>
    <path d="m18 22 8-6 9 5 9-7" opacity=".65"/>
    <path d="M62 25h14" strokeDasharray="2 4"/><rect x="78" y="11" width="18" height="34" rx="4"/><path d="M85 40h4"/>
  </svg>
}

type Props = {
  embedded: boolean; status: ControllerStatus; message: string; blocked: boolean; offline: boolean
  code: string; setCode(value: string): void; resume: boolean; connect(event: FormEvent): void; leave(): void
  game?: P2Game; view: CameraView | null; pad: ReactNode; step(value: number): void; camera(value: CameraCommand): void
}

export function HandsetController({ embedded, status, message, blocked, offline, code, setCode, resume,
  connect, leave, game, view, pad, step, camera }: Props) {
  const Container = embedded ? 'section' : 'main'
  const ready = !offline && status === 'paired'
  const active = ['pairing', 'paired', 'reconnecting', 'unpairing'].includes(status)
  const state = offline || blocked ? 'unavailable' : status
  return <Container className={'hc-panel' + (embedded ? '' : ' hc-standalone')} data-connection={state}>
    {!embedded && <><DemoGuide /><Link className="hc-back" to="/showroom">← Desktop Showroom</Link></>}
    <header className="hc-heading"><span>Desktop companion</span><h1>Showroom Controller</h1></header>
    <div className="hc-connection" role="status" aria-atomic="true">
      <div><strong><i aria-hidden="true" />{offline ? 'Device offline' : labels[state]}</strong><p>{offline
        ? 'Reconnect this phone to the network to use the controller.'
        : blocked ? 'Phone pairing is unavailable on this site. You can still browse the Showroom on your computer.'
        : message}</p></div>
      {!ready && <DeviceLink />}
    </div>
    {!active && !blocked && !offline && <form className="hc-pair" onSubmit={connect}>
      <label htmlFor="showroom-code">Pairing code</label>
      <input id="showroom-code" aria-describedby="showroom-code-hint" value={code} spellCheck={false} autoCorrect="off"
        autoComplete="off" autoCapitalize="characters" maxLength={6} enterKeyHint="go" placeholder="••••••"
        onChange={event => setCode(event.target.value.toUpperCase().replace(/[^A-F0-9]/g, ''))} />
      <p id="showroom-code-hint">Six characters from the desktop, using 0–9 and A–F.</p>
      <button className="hc-primary" type="submit" disabled={code.length !== 6}>{status === 'unavailable' ? 'Retry connection' : resume ? 'Resume connection' : 'Connect'}</button>
    </form>}
    {!active && !ready && <section className="hc-help"><h2>Find your code</h2>
      <ol><li>Open the <strong>Showroom</strong> on your computer.</li><li>Open <strong>Pair a phone controller</strong> if the code is hidden. Keep that tab open.</li></ol>
      <p>For a local session, use the same Wi-Fi on both devices.</p>
    </section>}
    {ready && <>
      <section className="hc-game">
        <div className="hc-now" aria-live="polite">
          {game && <LocalImage media={{ ...game.cover, alt: '' }} loading="eager" />}
          <div><span>Current game</span><h2>{game?.title ?? 'Waiting for a game…'}</h2>{game && <p>{game.primaryGenre}</p>}</div>
        </div>
        <div className="hc-step"><button type="button" onClick={() => step(-1)}><span aria-hidden="true">← </span>Previous</button>
          <button type="button" onClick={() => step(1)}>Next<span aria-hidden="true"> →</span></button></div>
      </section>
      <section className="hc-camera" aria-label="Desktop camera"><header><h2>View controls</h2>{view && <span>Zoom {view.zoom}%</span>}</header>
        {view ? <>{pad}<p className="hc-angles">Rotation {view.yaw}° · Tilt {view.pitch}°</p><div className="hc-zoom"><button type="button" onClick={() => camera({ type: 'zoom', direction: -1 })}>Zoom out</button>
          <button type="button" onClick={() => camera({ type: 'zoom', direction: 1 })}>Zoom in</button>
          <button type="button" onClick={() => camera({ type: 'reset' })}>Reset view</button></div></>
          : <p>Open the desktop 3D gallery to rotate and zoom. You can already switch games.</p>}
      </section>
    </>}
    {active && <button type="button" className="hc-leave" disabled={status === 'unpairing'} onClick={leave}>
      {status === 'pairing' ? 'Cancel connection' : status === 'unpairing' ? 'Disconnecting…' : 'Unpair'}</button>}
  </Container>
}

