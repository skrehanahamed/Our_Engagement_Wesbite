# Afrin & Rehan — Engagement Invitation

A bilingual (English / বাংলা) single-page engagement invitation website for **Afrin & Rehan**,
**Sunday 21 March 2027, 11:00 AM**, Barra, Khoyrasol, Birbhum, West Bengal.

Live: https://our-engagement-wesbite.renoanime1997.workers.dev

## Features

- "Open Invitation" splash screen with opening doors
- English / বাংলা language switch (remembered; share a link with `?lang=bn` or `?lang=en`)
- Animated hero with the couple's names, floral garlands, lanterns and ornaments
- Live countdown to the event
- Event details, couple portrait, venue map and directions
- Add-to-calendar (`.ics` download)
- RSVP that opens WhatsApp with a pre-filled message
- Background music (YouTube embed) with a mute button
- Respects `prefers-reduced-motion`

No framework, no build step, no dependencies: plain HTML, CSS and JavaScript.

## Project structure

```
index.html      Page markup (both languages, via data-lang spans)
style.css       All styling, incl. mobile performance overrides at the end
script.js       Language, countdown, calendar, RSVP, scroll reveal, music, map lazy-load, splash
fx.js           Name letter animation, scroll progress, hero parallax, particle canvas, garlands
_headers        Cloudflare cache/security headers
assets/img/     couple.webp, emblem.webp
```

## Run locally

Any static file server works:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Customising

All the editable values are at the top of `script.js`:

| Setting | Variable |
| --- | --- |
| Event date/time | `EVENT_START` (also update the `.ics` times in the calendar handler) |
| Venue coordinates | `LAT`, `LNG` (also the map `data-src` in `index.html`) |
| RSVP WhatsApp number | `PHONE` (country code, no `+`) |
| Music | `YT_ID` (YouTube video ID) |

Text for both languages lives in `index.html` inside `<span data-lang="en">` / `<span data-lang="bn">` pairs.
Photos are in `assets/img/` (keep them as optimised `.webp`).

## Deployment (Cloudflare)

The repo is connected to Cloudflare, which rebuilds and deploys automatically on every push to `main`.

```bash
git add -A && git commit -m "Update invitation" && git push
```

`_headers` makes HTML/CSS/JS revalidate on every load (updates appear immediately) and caches
`/assets/*` for a year. If you replace an image, give it a new filename.

## Performance notes (Android / mobile)

Heavy effects are reduced on phones and touch devices (`max-width: 768px` or `pointer: coarse`):

- The particle canvas is not created (add `?fx=1` to force it on for testing)
- Hero parallax and always-running decorative animations are disabled
- The Google Maps iframe loads only when scrolled near it
- The YouTube music player starts about 1.8 s after tapping Open, so it doesn't clash with the opening animation
- Testing aid: `?music=0` disables the music entirely

## Credits

Made with love for Afrin & Rehan.
