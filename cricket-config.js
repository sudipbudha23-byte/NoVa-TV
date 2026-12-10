/* NoVa TV public frontend configuration.
   Do NOT put private API keys in this file. Use your own secure server/worker endpoint.
   Expected response: an array, or { data: [...] } with fields such as:
   id, status (live/upcoming/completed), series, format, date, venue,
   teams: [{name, code, flag, score}, {name, code, flag, score}],
   note, scorecard: { batting: [{name,runs,balls,fours,sixes,strikeRate}] }
*/
window.NOVA_TV_CONFIG = {
  LIVE_API_URL: "",       // Example: "https://your-worker.example.workers.dev/api/live"
  API_HEADERS: {},        // Public headers only. Never expose secret keys here.
  OFFICIAL_STREAM_URL: "",// HTTPS embed URL from an authorised broadcaster/channel.
  REFRESH_MS: 30000
};