# NexusPlay · Prototype 1

A cinematic editorial storefront with the original Home, News, Release Calendar and editorial guides. Experience adds picture-led links to the shared Project 2 workflows. The canonical 36-game catalogue, collection, recommendations, comparison, 3D Showroom, mobile screens and study runner are imported from the sibling prototype-2 folder.

## Local run

From the repository root, use Node.js 24 and install both locked dependency sets.

    npm --prefix prototype-2 ci
    npm --prefix prototype-1 ci

Start the shared pairing server in one terminal, then start each site in a separate terminal.

    npm --prefix prototype-2 run pairing
    npm --prefix prototype-1 run dev
    npm --prefix prototype-2 run dev:lan

- Prototype 1 experience: http://127.0.0.1:5173/experience
- Prototype 2 home: http://127.0.0.1:5175/
- Matched mobile entry points: /mobile/a on Prototype 1 and /mobile/b on Prototype 2. Both variants remain available on both sites.
- For a physical phone, run Prototype 1 with npm run dev -- --host 0.0.0.0 from its own folder and open the computer's Wi-Fi IPv4 address on port 5173. The shared Socket.IO service stays on port 3102 and both Vite sites proxy requests to it.

## Catalogue and comparison

Use /games and /games/:slug for the same released-game data as Prototype 2. The editorial catalogue, release details, News and Release Calendar retain their own release records. Open /release-games for original release filters, or /guides for original editorial guides. Shared guide links use /guides?catalog=shared. For the formal mobile A/B tasks use the same four tasks and one study origin so both rounds are exported together. Browser storage is origin-specific, so collections, comparison selections and study records are independent across the two site ports.

## Build

Run npm run build from the prototype-1 directory. Keep both sibling folders in any build checkout. For Vercel with prototype-1 as the Root Directory, enable access to sources outside that directory. The frontend build installs both locked sets. Use the same independent Socket.IO endpoint for both frontends, adding both frontend origins to PAIRING_ORIGINS and setting VITE_PAIRING_URL in each build. The current builds have been checked locally. See [Vercel Preview acceptance](../prototype-2/VERCEL-PREVIEW.md) for deployment and device verification.
