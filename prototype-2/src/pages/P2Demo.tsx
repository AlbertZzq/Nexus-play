import { Link } from 'react-router-dom'
import { PageHeader } from '../components/common/PageHeader'
import '../styles/p2-demo.css'

export function P2Demo() {
  return <div className="p2-demo-start">
    <PageHeader title="Classroom Demo" description="Follow eight steps through the live NexusPlay site. The guide stays in this tab until you exit." />
    <div className="p2-demo-actions">
      <Link className="button-link" to="/?demo=desktop">Start desktop demo</Link>
      <Link className="button-link" to="/mobile/a?demo=a">Start mobile Design A demo</Link>
      <Link className="button-link" to="/mobile/b?demo=b">Start mobile Design B demo</Link>
    </div>
    <h2>Prepare both devices</h2>
    <p>Connect the computer and phone to the same Wi-Fi. Keep the desktop Showroom tab open and pair from the phone using the six-character code or the link shown on the desktop.</p>
    <p>Use a separate browser tab or profile from any active usability test. The demo uses your current library and comparison selections, so use a fresh profile for a clean classroom run.</p>
  </div>
}
