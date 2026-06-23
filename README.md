# Daily PWA

A simple offline-first habit tracker: daily streaks, a morning/evening skincare & hair routine, per-day to-dos, and weekly + monthly targets.

## Files

| File | Purpose |
|------|---------|
| `index.html` | The full app (React, all views, styling) |
| `icons/` | App icon (SVG source + PNG sizes for PWA & iOS) |
| `manifest.json` | PWA metadata — name, icons, colors, shortcuts |
| `sw.js` | Service worker — offline caching of app shell, CDN scripts & fonts |

## How to run

PWAs need to be served over http(s) — they don't work by double-clicking the file.

```bash
# from this folder
python3 -m http.server 8080
# then open http://localhost:8080
```

Or deploy the three files to any static host (Netlify drag-and-drop, Vercel, GitHub Pages).

### Install on device
- **iOS Safari**: Share → Add to Home Screen
- **Android Chrome / Desktop**: tap the in-app **Install** banner, or the browser's install icon

## Features

- **Today** — week strip (tap any past day to backfill), live stats, all habits, full routine, and that day's to-dos.
- **Streaks** — tap to mark done; each shows a 🔥 streak count and a 28-day history grid. Completing every habit triggers a celebration.
- **Routine** — grouped steps (Morning / Evening) with per-group progress bars.
- **Targets** — separate weekly and monthly lists, auto-scoped to the current week/month.
- **Settings** — light/dark theme, add/edit/reorder/remove your own habits and routine steps, JSON backup export & import, and reset.

## Data & backup

All data is stored in `localStorage` on the device — nothing leaves your browser. Because of that, **clearing browser data erases everything**, so use **Settings → Export backup** periodically. You can re-import that JSON on any device.

## Offline support

The service worker caches the app shell, CDN scripts, and fonts on first load. After that the app works fully offline.
