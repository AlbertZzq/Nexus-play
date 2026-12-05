# NexusPlay · Prototype 2 (standalone)

A released-game decision catalogue: 36 games, multi-genre/platform/mode filtering, source-native player ratings, platform-aware CAD prices and 61 specific external guides.

## Run

```powershell
npm ci
npm run dev
```

Open http://127.0.0.1:5174/.

Build/preview:

```powershell
npm run build
npm run preview
```

Preview: http://127.0.0.1:4174/

## Routes

`/`, `/games`, `/games/:slug`, `/guides`, `/library`, `/compare`, `/recommendations`, `/showroom`, `/controller`, `/mobile/a`, `/mobile/b`, `/usability-test`, `/usability-test/results`.

Retired routes: `/news` → `/`; `/calendar`/`/reviews` → `/games`; `/guides/:guideId` → `/guides`.

## Notes

This folder is a self-contained fork of NexusPlay Prototype 2. The shared original project remains under `F:\Codex\Workspaces
exusplay\.worktrees\implementation`.

The current P2 Home/popular showcase and price/Guides refinements are included from the working tree and may still be uncommitted in the original project. Missing console prices remain explicit; no console historical low is fabricated.

## Showroom phone pairing

On the desktop, run these commands in two terminals from this directory:

    npm run pairing
    npm run dev:lan

### Two Chrome windows

1. Open http://127.0.0.1:5175/showroom in one window and http://127.0.0.1:5175/mobile/a/controller in the other. Wait for the six-character code, enter it and tap Connect.
2. Test Previous and Next, drag the touchpad, zoom, and reset. Then change the game and rotate or zoom on the desktop. The controller should show the same current game and the actual rotation, tilt and zoom. An unavailable 3D scene disables camera commands while game switching remains available.
3. In the controller window, use DevTools to go offline briefly, then go back online. Once the transport detects the drop, verify the disabled controls and reconnect message. After recovery, verify the game and camera snapshot. Tap Unpair, open http://127.0.0.1:5175/mobile/b/controller, and enter the same code. To check session isolation, open a second Showroom with its own code and confirm it stays unchanged.

### Physical phone on Wi-Fi

1. Put the phone and computer on the same Wi-Fi. Find the computer's Wi-Fi IPv4 address with ipconfig. Reopen the desktop Showroom at http://DESKTOP_IP:5175/showroom. Replace DESKTOP_IP with the actual address.
2. Open http://DESKTOP_IP:5175/mobile/a/controller or http://DESKTOP_IP:5175/mobile/b/controller on the phone, enter the desktop code, and repeat the controls and state checks above. Briefly turn Wi-Fi off and back on. Test Unpair on the phone and Disconnect phone on the desktop.
3. If the phone cannot load the page, verify the IP, allow TCP 5175 on the Windows private network if needed, and check that the Wi-Fi allows devices to reach each other. The Vite proxy forwards /socket.io to the local backend on 127.0.0.1:3102. The phone only needs port 5175.

Each Showroom accepts one controller at a time. Codes accept new controllers for 10 minutes and can be renewed from the desktop. The same controller can reconnect within the 90-second grace period after a detected disconnect. Desktop Disconnect phone issues a new code. Leaving the Showroom normally ends pairing. Restarting the backend clears its in-memory sessions.

### Deployment checklist

See [Vercel Preview acceptance](./VERCEL-PREVIEW.md) for both project roots, environment settings, costs, and the desktop/phone test matrix.

1. In Vercel, import the repository and set Root Directory to prototype-2 (or the folder containing this README for a standalone upload). Use Node.js 24.x. The checked-in vercel.json selects Vite, runs npm ci and npm run build, publishes dist, and rewrites direct React Router URLs to index.html. See the [Vercel Vite guide](https://vercel.com/docs/frameworks/frontend/vite#using-vite-to-make-spas).
2. Provision a separate Node.js 24 web service with HTTPS and WebSocket upgrades, such as a [Render Web Service](https://render.com/docs/websocket). Use the same project root. Install with npm ci --omit=dev and start with npm run pairing. Set NODE_ENV=production and HOST=0.0.0.0, use the service-provided PORT, configure /health as the HTTP health check, and use one running instance because the pairing state is held in memory.
3. On the backend, set PAIRING_ORIGINS to the exact HTTPS frontend origins you will test (comma-separated, without trailing slashes). In Vercel, set VITE_PAIRING_URL to the backend HTTPS origin before building. Include the variable in each intended Vercel environment and rebuild after changing it. Vite's local /socket.io proxy is only for local use.
4. Before sharing the site, reload /games/elden-ring, /mobile/a/discover/filters, /controller and /study/results directly on the frontend host. Confirm game artwork loads, the backend /health returns OK, and two devices can connect, change a game, rotate and reconnect. If you deploy a preview, add that exact preview origin before testing pairing.


Protocol test: npm run test:pairing


## Demo and usability study

1. **Discover** — open Home, demonstrate the featured trailer, then search in Games and apply a platform or genre filter.
2. **Details and Compare** — open Elden Ring from the results, choose a CAD price platform, add it to Compare and add a second title. Point out the separate Steam and Metacritic rows.
3. **Recommendations and Library** — choose a platform and budget, check a matching reason and add a result to Wishlist. Open My Library to verify the saved entry.
4. **3D and phone** — open Showroom on the desktop. On the same Wi-Fi, open the phone link and connect. Change games, drag the pad, zoom and reset; disconnect using either device.
5. **A/B study** — show Dark Design A and Light Design B side by side, then launch /usability-test. Use the four tasks and compare the completed observations in /usability-test/results. Any classroom walkthrough should use a separate test browser profile so it does not mix with participant records.

- On the participant device, open /usability-test and enter an assigned anonymous ID (such as P07). Pick A → B or B → A. Start each task and open the assigned design in the same tab. Study comparison selections are separate from normal browsing. Return to the study after an automatic match or to record an observed error, manual outcome, or skip with a reason. Use the same goals in both rounds: Elden Ring details, RPG + PC filters, Hades + Balatro comparison, and a confirmed game change plus rotation on the paired Showroom. Complete both questionnaires and select a design preference. Use /usability-test/results to view the charts and saved sessions, export CSV, or delete a session after confirmation. The previous /study links redirect to the same pages.
- The active session is kept in sessionStorage under nexusplay-study-active. Saved attempts, survey ratings and preference are stored in localStorage under nexusplay-study-results, scoped to the browser origin. The CSV includes the study protocol and excludes pairing codes and tokens. The dashboard keeps unversioned records separate from fixed task goals, shows metric sample sizes, and can show complete A/B sessions only. Export from each browser origin used for collection. The comparison chart summarizes that browser's task records. Use the same test browser when you want a single local A/B chart, and alternate the first design across participants. Automated QA data is separate from participant data.

See [Project 2 feature inventory and evidence](./PROJECT2-REPORT.md) for course deliverables.
Classroom walkthrough: open /demo. See [the acceptance checklist and physical-device rehearsal](./PROJECT2-ACCEPTANCE.md) for the seven-minute route and fallback options.
