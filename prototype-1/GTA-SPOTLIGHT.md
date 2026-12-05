# GTA VI homepage spotlight

Updated 2026-11-20. Prototype 1 only.

## Selected image

- Reused existing official asset: public/assets/grand-theft-auto-vi-scene-1.jpg.
- Content: Jason and Lucia together, overlooking Vice City. This is the first screenshot in the existing GTA VI release record, not the detailed collage used on the detail page.
- Official source page: https://www.rockstargames.com/VI .
- No new image was downloaded or generated. Original file and detail-page artwork are unchanged.
- The image fills a right-aligned artwork area (65% of the viewport, capped at 1100px), with cover cropping at 50% 24%. A left-edge mask blends it into the text background. The dark overlay is strongest behind the copy.

## Link

The entire viewport-width spotlight is a single real link named “View Grand Theft Auto VI details”, using the previous CTA’s /release-games/grand-theft-auto-vi route. The visible CTA is a span inside that link. There are no nested links or additional tab stops. Focus uses a 3px visible inset outline.

## Browser verification

| Viewport | Far right / center / CTA | Tab + Enter | News top before and after |
| --- | --- | --- | --- |
| 1920 × 1080 | All passed, same tab | Passed, one spotlight tab stop | 475.47px → 475.47px |
| 1440 × 900 | All passed, same tab | Passed, visible focus | 471.38px → 471.38px |
| 1024 × 768 | All passed, same tab | Passed, one spotlight tab stop | 444.94px → 444.94px |

Both faces remain visible; introduction and dates remain readable. No page horizontal overflow or browser page errors detected.

- 23 Vitest tests passed.
- ESLint passed.
- TypeScript and production build passed. Existing Three.js bundle size advisory remains.
- No deployment or Git commit.

Screenshots and exact browser metrics: .cache/spotlight/home-1440.png, home-1024.png, home-1920.png, focus-1440.png, results.json.
