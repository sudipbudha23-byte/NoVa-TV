# NoVa TV — Cricket Live Platform

The GitHub Pages frontend is ready. It currently shows clearly labelled sample cards until a live data provider is connected.

## Files
- `index.html`: NoVa TV home and match centre.
- `nova-tv.css`: responsive dark sports UI.
- `nova-tv.js`: match rendering, filters, match detail dialog, refresh loop and stream embed.
- `cricket-config.js`: public configuration only.

## Connect automatic live scores
1. Choose a cricket data provider and confirm its Nepal/international match coverage, ball-by-ball availability, refresh limits, attribution rules and commercial/display licence.
2. Create a private backend endpoint (for example a Cloudflare Worker or another server-side function). Store the provider API key as a server-side secret. Do not paste private keys into `cricket-config.js` or any public GitHub file.
3. Make the backend return JSON as an array or `{ "data": [...] }`. Each match should include `id`, `status` (live/upcoming/completed), `series`, `format`, `date`, `venue`, `teams` (two objects with `name`, optional `flag` and `score`) and optional `note`. Keep the provider's scorecard in `scorecard.batting` if available.
4. Set `LIVE_API_URL` in `cricket-config.js` to your backend's public read-only endpoint. The page refreshes every 30 seconds by default (minimum 15 seconds).
5. Map the provider's actual response to this common format in the backend. Never invent missing scores or mark sample content as live.

## Official video
Set `OFFICIAL_STREAM_URL` to an HTTPS embed URL that the broadcaster/organiser permits other websites to embed. Supported hosts in the current frontend: YouTube, YouTube no-cookie and Vimeo player. NoVa TV does not scrape, relay or rebroadcast protected feeds.

## Important
GitHub Pages is static hosting. It cannot safely keep private API credentials or run a server. Automatic live scores need a separate backend/proxy and a licensed cricket data API. Live video availability depends on the official rights holder and embed permission.
