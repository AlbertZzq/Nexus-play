# P1 Desktop Acceptance Plan
Goal: Finish the existing P1 desktop publication flow without changing P2 or mobile.
Architecture: Correct P1 release-event selection first; reuse article records and existing game/guide routes. Preserve the GTA single-link hero and current design.
Tech stack: React, TypeScript, Vite, Vitest, existing Playwright.

- [x] Fix upcoming release selectors first: one month and platform inside the section, options/results/count from the same events, platform dates, full reset and readable date range. Add failing regression, implement and verify.
- [x] Label older Home stories Featured news using the same newsroom data as News. Keep hero and featured gameplay introductions.
- [x] Verify Home/calendar/detail agreement and Games search/filter/return-scroll. Fix only observed P1 routing/context gaps; preserve shared P2 logic.
- [x] Lead Stardew with direct day-one buying advice; explain optional cap once with the Meadowlands exception next to it. Exercise all featured guides and desktop Experience tools.
- [x] Verify at 1024,1440,1920 in Chrome; run tests,lint,TypeScript,production build; compare P2/mobile source hashes with baseline and read-only review. No deployment or commit.

## Verified result
- P1 only: upcoming month/platform choices, visible cards and count now derive from the same release events; Reset restores all three currently upcoming games. Platform-specific dates carry into Home and Calendar detail links. Local calendar-day status is consistent near UTC midnight.
- Home keeps its current GTA VI artwork, headline, synopsis and single accessible link; older shared newsroom stories are labelled Featured news.
- Fixed P1 release catalogue return URL and scroll restoration; existing shared released-Games return behavior remains intact.
- Stardew opens directly with buying advice and adjacent Meadowlands exception; optional 200g cap appears once. Article edit date is labelled accurately. Existing full guides and action-led Experience cards retained.
- Final checks: 40 Vitest tests, ESLint, TypeScript and Vite production build passed. Read-only review completed.
- Chrome: 18 main flow checks plus three additional normal-use flows passed; 24 inner-page/desktop-width combinations at 1024/1440/1920 had no horizontal overflow, clipped key controls or missing visible images. Refreshed final Stardew layout at all three widths.
- Verified hero far-right/center/CTA/Tab+Enter same-tab clicks, logo and active navigation, search/no-results/reset, combined release filters, both Home/Calendar detail journeys, list search/platform/sort/view/scroll and browser Back, five guide routes including all three Home guide gateways, and Compare selection/persistence.
- P2 isolation: 150 P2 source/server/config file hashes unchanged, including mobile implementation. No deployment or Git commit.
- Evidence: prototype-1/.cache/desktop-acceptance/browser-results.json, desktop-matrix.json, home-1440.png and scope-check.json.
- Remaining: existing lazy-loaded 3D chunk is 565.8 kB minified (Vite warning); external publisher availability and online video playback were not revalidated over the public network in this desktop pass.
