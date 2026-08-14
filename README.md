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
  (currently set to 2026-10-20 — verify before launch).
- **Share text** → `SITE.shareText` in `playlist.js`.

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
