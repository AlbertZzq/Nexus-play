# P1 Desktop Refinement Implementation Plan
Goal: Improve the existing P1 desktop headline, guide tasks, tool-card clarity and GTA recommendations without affecting P2.
Architecture: Reuse the existing single spotlight link, P1 structured guide records, shared Compare page, and P1 game cards. Keep game IDs, media and routes.
Tech stack: React, TypeScript, Vite, Vitest and the existing Playwright installation.

- [x] Home: rename headline/CTA; retain the two-line heading footprint and 1440px artwork; at 1024px show a shorter synopsis in a narrower column. Verify artwork navigation, text bounds and crop in Chrome.
- [x] Guides: add two sourced, complete P1 guides for Stardew first-week spending and Elden Ring starting-class choice. Reuse GuideDetail and test cards, readable steps and game links.
- [x] Experience: replace game plot text with exact destination actions. Keep Compare a generic tool that opens the current selection; no named matchup is promised. Test navigation and real game selection.
- [x] GTA details: use three curated existing catalogue entries with short editorial connection reasons, rather than platform overlap. Keep the generic selector for other games. Verify recommendation destinations.
- [x] Run scoped failing tests before implementation, final TypeScript/lint/tests/build, Chrome workflows at 1024 and 1440, and a read-only review. Preserve all prior work; no deployment or commit.

## Verification
- 31 Vitest tests passed, ESLint passed, TypeScript and production build passed.
- Real Chrome at 1024×768 and 1440×900: image and CTA open GTA details in the same tab. Artwork, banner height and news position are unchanged from baseline. At 1024px the synopsis ends at x=404px.
- Both new guide cards open complete internal articles with 12 ordered steps each. Links from release and shared details to each guide were exercised.
- Experience Compare entry opens the current generic comparison; two selected games survive reload and re-entry. Cards promise no named preset.
- All three GTA recommendations open the intended edition’s release page and display a connection reason.
- No browser page errors. Read-only review found no important issues.
- Evidence: prototype-1/.cache/desktop-refinement/results.json and screenshots in the same folder.
- Existing 3D bundle size advisory remains; no P2 files, deployment or Git commit were changed.
