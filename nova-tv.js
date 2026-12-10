(() => {
const cfg=window.NOVA_TV_CONFIG||{};
const $=id=>document.getElementById(id);
const state={matches:[],filter:"all",connected:false};
const sample=[
 {id:"sample-nep-uae",status:"upcoming",series:"Illustrative fixture · not a real schedule",format:"T20",date:"Schedule pending",venue:"Venue to be confirmed",teams:[{name:"Nepal",code:"NEP",flag:"🇳🇵"},{name:"Opponent",code:"OPP",flag:"🏏"}],note:"Connect a live-score provider to load verified fixtures."},
 {id:"sample-score",status:"upcoming",series:"Sample scorecard layout",format:"ODI",date:"Demo only",venue:"—",teams:[{name:"Home XI",code:"HOM",flag:"🏏"},{name:"Away XI",code:"AWY",flag:"🏏"}],note:"No live score is being displayed."}
];
function safe(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function normalize(raw){
 const list=Array.isArray(raw)?raw:(raw?.data||raw?.matches||raw?.results||[]);
 return list.map((m,i)=>{
  const teams=m.teams||m.teamInfo||[];
  const t=(idx)=>{const x=teams[idx]||{};return {name:x.name||x.teamName||m[ idx===0?"team1":"team2"]||"Team",code:x.code||x.shortName||"",flag:x.flag||"🏏",score:x.score||x.runs||""};};
  let status=String(m.status||m.state||"upcoming").toLowerCase();
  if(status.includes("live")||status.includes("in progress")||status.includes("innings"))status="live";
  else if(status.includes("complete")||status.includes("result")||status.includes("finished"))status="completed";
  else status="upcoming";
  return {id:String(m.id||m.matchId||i),status,series:m.series||m.tournament||m.name||"Cricket",format:m.format||m.matchType||"MATCH",date:m.dateTimeGMT||m.date||m.startTime||"",venue:m.venue||"",teams:[t(0),t(1)],note:m.statusText||m.note||"",raw:m};
 });
}
function render(){
 const filtered=state.matches.filter(m=>state.filter==="all"||m.status===state.filter);
 $("matchGrid").innerHTML=filtered.length?filtered.map(m=>`
 <article class="match-card" tabindex="0" role="button" data-match="${safe(m.id)}" aria-label="View ${safe(m.teams[0].name)} versus ${safe(m.teams[1].name)}">
 <div class="match-top"><span>${safe(m.series)}</span><span class="state ${m.status}">${m.status.toUpperCase()}</span></div>
 <div class="teams">${m.teams.map(t=>`<div class="team-row"><span class="team-flag">${safe(t.flag)}</span><span class="team-name">${safe(t.name)}</span><span class="team-score">${safe(t.score||"—")}</span></div>`).join("")}</div>
 <div class="match-bottom"><span>${safe(m.format)} · ${safe(m.date||"Date TBA")}</span><b>Match centre →</b></div>
 ${m.id.startsWith("sample")?'<div class="sample-tag">SAMPLE UI · NOT LIVE DATA</div>':""}</article>`).join(""):'<div class="empty-state">No matches in this category right now.</div>';
 $("scheduleList").innerHTML=state.matches.filter(m=>m.status==="upcoming").map(m=>`<div class="schedule-row"><span class="schedule-date">${safe(m.date||"Date TBA")}</span><span class="schedule-teams">${safe(m.teams[0].name)} vs ${safe(m.teams[1].name)}</span><span class="schedule-series">${safe(m.series)}</span><span class="schedule-format">${safe(m.format)}</span></div>`).join("")||'<div class="empty-state">No upcoming fixtures received yet.</div>';
 $("tickerText").textContent=state.connected?state.matches.length+" match(es) received from the configured cricket data source.":"Your cricket destination — live scores, fixtures and match coverage.";
}
function showDetail(id){
 const m=state.matches.find(x=>x.id===id);if(!m)return;
 const raw=m.raw||{};
 const scorecard=raw.scorecard||raw.scoreCard||{};
 $("matchDetail").innerHTML=`<div class="eyebrow">MATCH CENTRE</div><h2 class="detail-title">${safe(m.teams[0].name)} vs ${safe(m.teams[1].name)}</h2><p class="detail-muted">${safe(m.series)} · ${safe(m.format)} · ${safe(m.venue)}</p><div class="teams">${m.teams.map(t=>`<div class="team-row"><span class="team-flag">${safe(t.flag)}</span><b>${safe(t.name)}</b><span class="team-score">${safe(t.score||"Score unavailable")}</span></div>`).join("")}</div><p class="detail-muted">${safe(m.note||"Detailed innings and ball-by-ball data will appear when supplied by your API provider.")}</p>${Array.isArray(scorecard.batting)?'<h3>Batting</h3><table class="detail-table"><tr><th>Player</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr>'+scorecard.batting.map(p=>'<tr><td>'+safe(p.name)+'</td><td>'+safe(p.runs)+'</td><td>'+safe(p.balls)+'</td><td>'+safe(p.fours)+'</td><td>'+safe(p.sixes)+'</td><td>'+safe(p.strikeRate)+'</td></tr>').join("")+'</table>':""}`;
 $("matchDialog").showModal();
}
async function load(){
 const endpoint=cfg.LIVE_API_URL;
 if(!endpoint){state.matches=sample;render();return;}
 try{
  const res=await fetch(endpoint,{headers:cfg.API_HEADERS||{},cache:"no-store"});
  if(!res.ok)throw new Error("API response "+res.status);
  const data=await res.json();const matches=normalize(data);
  if(!matches.length)throw new Error("No matches returned");
  state.matches=matches;state.connected=true;$("connectionNotice").hidden=true;render();
 }catch(err){state.matches=sample;render();$("connectionNotice").innerHTML='<span class="notice-icon">!</span><span><b>Could not load live cricket data.</b> Check the API endpoint and provider response. Sample cards are shown instead.</span>';console.warn("NoVa TV live data:",err);}
}
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-filter]").forEach(x=>x.classList.remove("active"));b.classList.add("active");state.filter=b.dataset.filter;render();}));
$("matchGrid").addEventListener("click",e=>{const card=e.target.closest("[data-match]");if(card)showDetail(card.dataset.match);});
$("matchGrid").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-match]")){e.preventDefault();showDetail(e.target.dataset.match);}});
$("closeDialog").addEventListener("click",()=>$("matchDialog").close());
$("matchDialog").addEventListener("click",e=>{if(e.target===$("matchDialog"))$("matchDialog").close();});
$("menuBtn").addEventListener("click",()=>document.querySelector("nav").classList.toggle("open"));
$("year").textContent=new Date().getFullYear();
if(cfg.OFFICIAL_STREAM_URL){
 try{const u=new URL(cfg.OFFICIAL_STREAM_URL);if(u.protocol==="https:"&&["www.youtube-nocookie.com","www.youtube.com","player.vimeo.com"].includes(u.hostname)){$("streamFrame").innerHTML='<iframe src="'+safe(u.href)+'" title="Official cricket stream" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>';}}catch(e){console.warn("Invalid official stream URL");}
}
load();if(cfg.LIVE_API_URL)setInterval(load,Math.max(15000,Number(cfg.REFRESH_MS)||30000));
})();