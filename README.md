# Sankar & Aparna — Wedding Invitation Website

A mobile-first, animated South Indian (Kerala parchment) wedding invitation website built from Stitch project **`4268369545912209362`** (`Wedding Invitation Web Page`).

## Highlights
- **Mobile-first & aspect-ratio locked:** Every illustration and `9:16` watercolor/parchment backdrop uses its exact natural aspect ratio with safe-area support and fluid `clamp()` typography.
- **Zero-dependency Node.js server:** No `node_modules` bloat; runs cleanly with Node.js built-ins.
- **Full ceremonial animations:** Ambient drifting jasmine/rose petals and gold sparkles, scroll-progress hairline, staggered scroll reveals, interactive tap bursts, smooth page transitions, `digit-tick` countdown flip-pop, and full `prefers-reduced-motion` support.
- **Live burning sacred Agni fire:** 60fps HTML5 Canvas 2D real-time fire simulation (`js/fire.js`) aligned to the Homa Kundam in `assets/images/wedding_couple_fire.png`.
- **Self-contained scannable SVG QR codes:** Generated locally with zero external CDN dependencies (`js/qr.js`).
- **Live shared Wishes & Comments Wall:** Persistent `GET/POST /api/wishes` and heart counter (`POST /api/wishes/:id/heart`) backed by `data/wishes.json`.
- **Host PIN moderation:** Guests see a clean wishes wall; deleting comments or clearing all wishes requires a private Host PIN (`POST /api/host/verify` + `X-Host-Pin` header).

## Pages
- `/` (`index.html`) — Landing envelope with couple holding hands, Malayalam monogram, and calligraphic title
- `/invitation.html` — Monogram intro, family lineage, date banner (`Sunday | 31st | January 2027 · 17 Makaram 1202`), live countdown, live burning Agni fire, venue cards with QR codes, Google Calendar link, and `.ics` download
- `/schedule.html` — Morning ceremony timeline with highlighted Auspicious Muhurtham (`11:00 AM`) and evening reception details
- `/wishes.html` — Live shared Wedding Wishes & Comments Wall (with `/rsvp` and `/rsvp.html` redirecting here)

## Run Locally
```bash
npm start
```
The server listens on `0.0.0.0:5173` and prints both your local (`http://127.0.0.1:5173`) and mobile Wi-Fi LAN URLs.

## Deploy on Vercel (with Live Shared Wishes)
This repo is pre-configured with `vercel.json` and zero-dependency serverless API routes under `api/`:

1. Go to https://vercel.com/new and import **`hgovind195/Sankar-Aparna-Wedding`** (Framework Preset: **Other**; leave Build Command & Output Directory blank).
2. In your Vercel project → **Storage** tab → connect **Upstash Redis** (free tier). Vercel automatically sets `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`).
3. In **Settings → Environment Variables**, add:
   - `HOST_PIN` = your private 6-digit PIN (e.g., `500062`)
4. Redeploy from **Deployments** — every wish, heart, and Host PIN delete now persists globally in real time!

## Host PIN Configuration
- Set the `HOST_PIN` environment variable in production, or edit the gitignored local file `data/host-pin.txt`.
- If neither exists, the server automatically generates a random 6-digit PIN in `data/host-pin.txt` on startup (blocked from HTTP access with `403`).

## Design System
See [`DESIGN.md`](./DESIGN.md) for the complete extracted color palette, typography scale, spacing, elevation, motion tokens, and asset inventory.
