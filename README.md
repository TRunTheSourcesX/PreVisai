# PreVis.ai — Social Cinematic Studio & Regional Pitch Tournaments

The remodeled web app for **[previstt.com](https://previstt.com)** — combining PreVis.ai's 5-agent cinematic pitch generator with an Instagram-style visual social feed and vertical **Shorts-style Regional Pitch Tournaments**.

## Features

- **Instagram-Style Visual Feed & Premiere Stories** — Circular gradient-ring stories with auto-advancing teaser playback, multi-frame storyboard carousels, cinematographer camera HUD, double-tap heart burst, likes, comments, moodboard saves, and one-tap **Remix in Studio**.
- **Regional Tournaments (Shorts + Grid)** — Live qualifiers across **North America (`NA`)**, **Asia-Pacific (`APAC`)**, **Europe (`EU`)**, **Latin America (`LATAM`)**, and **All Regions (Global)**.
  - Vertical scroll-snap **Shorts** viewing with Ken Burns slow-drift, 35mm film grain overlay, right-rail action controls (**Vote**, **Like**, **5-Agent Deck**, **Notes**, **Remix**, **Save**), keyboard shortcuts (`↑`/`↓`, `V` to vote, `Space` to pause), live countdown timer, and synced regional standings.
  - One-click toggle between **Shorts** and **Grid** modes.
- **5-Agent Greenlight Studio** — `Writer → Clearance → Director → Cinematographer → Teaser` pipeline with animated progress bar, instant pitch generation, and direct publishing to the Feed or a Regional Tournament (`localStorage` persistence).
- **Cinema-Grade Motion & Mobile Ready** — Native top-layer `<dialog>` animations (`@starting-style` + `allow-discrete` + fallback), CSS `linear()` spring physics, SPA View Transitions, `prefers-reduced-motion` support, installable PWA `manifest.webmanifest`, `viewport-fit=cover`, safe-area insets, and `touch-action: manipulation`.

## Local Development

```bash
npm install
npm run dev
```

## Deploy to Replit (`previstt.com`)

This repository includes a pre-configured [`.replit`](./.replit) file for **Replit Static Deployment** plus [`public/ads.txt`](./public/ads.txt):

1. In Replit, click **Create App → Import from GitHub** and select this repository.
2. Click **Publish / Deploy → Static** (Replit auto-reads `.replit`: build command `npm run build`, public directory `dist`, SPA rewrite `/* -> /index.html`).
3. Under **Deployments → Settings → Domains**, link **`previstt.com`** (detach it from the older Repl first if it's currently bound there).

## Production Build

```bash
npm run build
npm run preview
```
