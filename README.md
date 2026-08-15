# दशैं घर (Dashain Ghar)

A nostalgic corner of the internet — malshree dhun, linge ping, kites and the
songs of Dashain. Same formula as saloon.wtf / busdriver.wtf, but for Nepal.

## Run locally

The YouTube player needs an `http://` origin (opening `index.html` directly as
a `file://` may not play), so serve the folder:

```sh
cd dashain-ghar
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy (free)

- **Vercel / Netlify**: drag-drop this folder in their dashboard, done.
  You get `something.vercel.app` for free.
- **GitHub Pages**: push this folder to a repo, enable Pages.
- Later, point a domain at it (`.com.np` is free for Nepali citizens via
  register.com.np; `.wtf`/`.xyz` are paid).

## Customize

- **Songs** → edit `playlist.js`. Each entry is `{ id, title, artist }` where
  `id` is the YouTube id (the part after `watch?v=`). Some label-owned videos
  block embedding — the player auto-skips them, but test after adding.
- **Countdown date** → `SITE.dashamiDate` in `playlist.js`. Set it to the
  actual Bijaya Dashami date from the Nepali patro each year
  (currently 2026-10-21, Kartik 4 2083 — verify before launch).
- **Share text** → `SITE.shareText` in `playlist.js`.

## Visitor counter

The badge in the nav and the line in the footer run in one of two modes,
chosen automatically at runtime:

| Mode | Shows | Needs |
|---|---|---|
| **live** (preferred) | people actually on the site right now | `api/presence.js` + Upstash env vars |
| **recent** (fallback) | page loads in the last 5 minutes | nothing |

Until the env vars exist, `/api/presence` answers 503 and the client falls
back on its own, relabelling itself so it never claims to show live people.

### Turning on live presence

1. Make a free database at [console.upstash.com](https://console.upstash.com)
   → **Create Database** → Redis → pick a region near your visitors
   (Singapore or Mumbai for Nepal).
2. On the database page, copy **`UPSTASH_REDIS_REST_URL`** and
   **`UPSTASH_REDIS_REST_TOKEN`** (REST API section — not the `redis://` one).
3. In Vercel → your project → **Settings → Environment Variables**, add both
   with those exact names, for Production.
4. **Redeploy** (Deployments → ⋯ → Redeploy). Env vars only reach a build.

The badge should flip from `recent` to `online` on the next load.

How it works: each tab sends a heartbeat every 15s carrying a random id.
The server re-scores that id in a Redis sorted set, drops anything not seen
for 40s, and counts what's left. Nothing relies on catching a "user left"
event — a closed tab just ages out — so the number falls on its own and
can't drift upward. The whole thing is one Redis pipeline per heartbeat,
which sits far inside Upstash's free tier for a site this size.

## Controls

| Key | Action |
|---|---|
| Space | play / pause |
| ← / → | seek −10s / +10s |
| N / P | next / previous song |
| L | playlist drawer |
| T | show/hide the TV (video) |
| K | fly a kite 🪁 |

## Launch tips

- Best window: 2–3 weeks before Ghatasthapana, when Dashain feeling starts.
- Post a short screen-record with malshree dhun audible — that first tune is
  the whole hook.
- Tag it like the Indian trend did: a one-line story ("यो वर्ष घर जान
  नपाउनेहरूका लागि") beats a feature list.
