# NoVa TV — Sportmonks Cricket API

## Secure proxy
The frontend uses a Cloudflare Worker at `workers/sportmonks-worker.js`. The Worker calls Sportmonks Cricket API v2.0 `/livescores` and requests localteam, visitorteam, league, venue, runs, scoreboards, batting, bowling, balls and lineup relationships.

1. Create a Cloudflare Worker and paste/deploy `workers/sportmonks-worker.js`.
2. In Worker Settings → Variables and Secrets, add a secret named `SPORTMONKS_API_TOKEN` containing your private token.
3. Deploy. Copy the Worker URL.
4. In `cricket-config.js`, replace the example `LIVE_API_URL` with `https://YOUR-WORKER-URL/api/live`.
5. Commit that public URL. Never commit the token.

The site refreshes every 30 seconds. The Worker never returns the token to the browser. Empty livescores may mean no covered match is currently in play. API access and competition coverage depend on your Sportmonks subscription. Check the provider's rate limits and display/licensing terms.

If your token was ever committed publicly, revoke it in MySportmonks and generate a new one. Official match video is separate and must use an authorised embeddable source.
