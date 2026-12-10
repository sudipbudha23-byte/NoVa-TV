// Cloudflare Worker for NoVa TV. Configure SPORTMONKS_API_TOKEN as a Worker Secret.
const ALLOWED_ORIGIN = "https://sudipbudha23-byte.github.io";
export default {
 async fetch(request, env, ctx) {
  const url = new URL(request.url);
  const cors = {"Access-Control-Allow-Origin":ALLOWED_ORIGIN,"Access-Control-Allow-Methods":"GET, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Cache-Control":"public, max-age=45"};
  if (request.method === "OPTIONS") return new Response(null,{headers:cors});
  if (request.method !== "GET" || url.pathname !== "/api/nepal-live") return new Response("Not found",{status:404,headers:cors});
  if (!env.SPORTMONKS_API_TOKEN) return Response.json({error:"Server API token is not configured"},{status:503,headers:cors});
  const cache=caches.default, cacheKey=new Request(new URL("/api/nepal-live",url.origin).toString());
  const cached=await cache.match(cacheKey);
  if(cached)return new Response(cached.body,{status:cached.status,headers:{...Object.fromEntries(cached.headers),...cors}});
  const api=new URL("https://cricket.sportmonks.com/api/v2.0/livescores");
  api.searchParams.set("api_token",env.SPORTMONKS_API_TOKEN);
  api.searchParams.set("include","localteam,visitorteam,runs,league");
  const upstream=await fetch(api.toString(),{headers:{Accept:"application/json"}});
  if(!upstream.ok)return Response.json({error:"Cricket provider error "+upstream.status},{status:502,headers:cors});
  const raw=await upstream.json();
  const fixtures=(raw.data||[]).filter(f=>{
   const a=f.localteam?.data?.name||f.localteam?.name||"", b=f.visitorteam?.data?.name||f.visitorteam?.name||"";
   return /\bnepal\b/i.test(a+" "+b);
  });
  const response=Response.json({data:fixtures,updated_at:new Date().toISOString()},{headers:cors});
  ctx.waitUntil(cache.put(cacheKey,response.clone()));
  return response;
 }
};
