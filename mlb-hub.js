/* MLB Lab Hub parity (additive preview, Dec 23 2026).
   1) Shared left sidebar (side.js) replaces the inline <aside>; both pages use the same MLB Lab menu.
   2) Player profile side pop-up: every player name opens it. Tabs switch between the player's MLB Lab view
      (season / last 5 / last 10 / game log from official MLB stats) and every prop Bet Lab posts for the player today.
      Watchlist star (shared Sports Labs watchlist) + Add to Slip (slip.js). Links to the player's current matchup / HR King / pitcher view.
   3) Live-game status badges on slate games (official MLB status + score).
   4) #parlays: Running record + History move to the bottom in one collapsed <details> with per-record counters.
   5) Dark rounded/pill styling for the page's native search input and team select.
   6) Game Script: history date filter capped at today (ET).
   Display only: no data files, published rows or logged results are changed. */
(function(){
"use strict";
if(window.__mlbHub)return;window.__mlbHub=1;
var PAGE=(location.pathname.split("/").pop()||"index.html").replace(".html","")||"index";
var IS_GS=PAGE==="game-script";
var E=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var NK=function(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z]/g,"")};
var todayET=function(){return new Date().toLocaleDateString("en-CA",{timeZone:"America/New_York"})};
var pct=function(x,d){return x==null||!isFinite(x)?"–":(x*100).toFixed(d==null?0:d)+"%"};
var f1=function(x,d){return x==null||!isFinite(x)?"–":(+x).toFixed(d==null?1:d)};

/* ---------------- shared CSS ---------------- */
var css=[
"body.mlb-hub aside:not(.sl-side){display:none!important}",
"body.mlb-hub #scrim{display:none!important}",
"body.mlb-hub header .mb{display:none!important}",
"html.slm-on body.mlb-hub header button.mb{display:none!important}",
"body.mlb-hub main{margin-left:0!important}",
"body.mlb-hub .sl-side a.cur{box-shadow:inset 3px 0 0 #ff9f43}",
"body.mlb-hub input#q,body.mlb-hub .filters select,body.mlb-hub select,body.mlb-hub input[type=text],body.mlb-hub input[type=search]{appearance:none;-webkit-appearance:none;background-color:#0f1524;color:#e6ebff;border:1px solid #26304f;border-radius:999px;padding:8px 14px;font:600 13px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;outline:none;min-height:36px}",
"body.mlb-hub select{padding-right:32px;background-image:linear-gradient(45deg,transparent 50%,#8d97b8 50%),linear-gradient(135deg,#8d97b8 50%,transparent 50%);background-position:calc(100% - 18px) 52%,calc(100% - 13px) 52%;background-size:5px 5px;background-repeat:no-repeat;cursor:pointer}",
"body.mlb-hub input#q::placeholder{color:#8d97b8}",
"body.mlb-hub input#q:focus,body.mlb-hub select:focus{border-color:#4fc3ff;box-shadow:0 0 0 3px rgba(79,195,255,.18)}",
"body.mlb-hub select option{background:#0f1524;color:#e6ebff}",
"#sl-gs select,#sl-gs input{color-scheme:dark}",
"#sl-gs .slgs-filt select,#sl-gs .slgs-ctl select{appearance:none;-webkit-appearance:none;background-color:#0f1524;color:#e6ebff;border:1px solid #26304f;border-radius:999px;padding:7px 30px 7px 13px;font:600 13px system-ui;background-image:linear-gradient(45deg,transparent 50%,#8d97b8 50%),linear-gradient(135deg,#8d97b8 50%,transparent 50%);background-position:calc(100% - 17px) 52%,calc(100% - 12px) 52%;background-size:5px 5px;background-repeat:no-repeat}",
".mlb-pl{cursor:pointer;border-radius:4px}",
".mlb-pl:hover{text-decoration:underline dotted;text-underline-offset:3px}",
".mlb-pl:focus-visible{outline:2px solid #4fc3ff;outline-offset:2px}",
".mlb-live{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:800;border:1px solid #26304f;background:#1a2340;color:#c9cfe6;white-space:nowrap;vertical-align:middle;margin-left:6px}",
".mlb-live.live{background:#3a0f1a;border-color:#7a2f45;color:#ff8a97}.mlb-live.live i{width:7px;height:7px;border-radius:50%;background:#ff6b7a;display:inline-block;animation:mlbpulse 1.2s infinite}",
".mlb-live.final{background:#0c2b20;border-color:#1d6b4c;color:#3ddc97}.mlb-live.off{background:#2a2205;border-color:#6b5512;color:#ffc857}",
"@keyframes mlbpulse{0%,100%{opacity:1}50%{opacity:.3}}",
"details.mlb-res{background:#131a2e;border:1px solid #26304f;border-radius:14px;margin:18px 0 10px;overflow:hidden}",
"details.mlb-res>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:800;font-size:14px;padding:12px 14px;color:#e6ebff}",
"details.mlb-res>summary::-webkit-details-marker{display:none}",
"details.mlb-res>summary .car{margin-left:auto;color:#7dd3fc;font-size:12px;font-weight:700}",
"details.mlb-res>summary .car::after{content:'Show'}details.mlb-res[open]>summary .car::after{content:'Hide'}",
"details.mlb-res>summary .sub{font-weight:600;color:#8d97b8;font-size:12px}",
".mlb-cnt{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px;padding:0 14px 12px}",
".mlb-cnt>div{background:#0f1524;border:1px solid #26304f;border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:2px}",
".mlb-cnt span{font-size:11px;color:#8d97b8;font-weight:700}.mlb-cnt b{font-size:17px;font-variant-numeric:tabular-nums}.mlb-cnt small{font-size:11px;color:#8d97b8}",
".mlb-res .in{padding:0 14px 4px}.mlb-res .in>.card{margin-bottom:10px}",
"#mlb-pov{position:fixed;inset:0;z-index:2147482000;background:rgba(5,9,20,.72);backdrop-filter:blur(4px);display:none;justify-content:flex-end}",
"#mlb-pov.open{display:flex}",
"#mlb-pov .pnl{width:min(600px,100%);height:100%;overflow-y:auto;background:#0d1326;border-left:1px solid #26304f;color:#e6ebff;font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:-12px 0 40px rgba(0,0,0,.5)}",
"#mlb-pov .top{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 14px;background:rgba(13,19,38,.96);border-bottom:1px solid #26304f}",
"#mlb-pov .top .ttl{font-weight:800;font-size:13px;color:#8d97b8;letter-spacing:.04em;text-transform:uppercase}",
"#mlb-pov .x{margin-left:auto;background:#141a30;border:1px solid #26304f;color:#e6ebff;border-radius:99px;padding:6px 12px;font:700 12px system-ui;cursor:pointer}",
"#mlb-pov .bd{padding:14px}",
"#mlb-pov .hero{display:flex;gap:14px;align-items:center;background:linear-gradient(120deg,#2b1640,#131a2e 55%,#0e2a3a);border:1px solid #26304f;border-radius:16px;padding:14px;margin-bottom:12px}",
"#mlb-pov .hero img{width:72px;height:72px;border-radius:50%;border:3px solid #ff9f43;background:#0008;object-fit:cover}",
"#mlb-pov .hero h2{margin:0;font-size:20px}",
"#mlb-pov .m{color:#8d97b8}#mlb-pov .small{font-size:12px}",
"#mlb-pov .acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center}",
"#mlb-pov .pb{background:#141a30;border:1px solid #26304f;color:#e6ebff;border-radius:99px;padding:6px 12px;font:700 12px system-ui;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:4px}",
"#mlb-pov .star{background:none;border:0;font-size:20px;padding:0 4px;color:#ffc857;cursor:pointer;vertical-align:middle}",
"#mlb-pov .tabs{display:flex;gap:3px;overflow-x:auto;background:#0f1524;border:1px solid #26304f;border-radius:999px;padding:3px;margin-bottom:12px;scrollbar-width:thin}",
"#mlb-pov .tabs button{flex:0 0 auto;border:0;background:none;color:#8d97b8;font:700 12.5px system-ui;padding:7px 13px;border-radius:999px;cursor:pointer;white-space:nowrap}",
"#mlb-pov .tabs button.on{background:#22305a;color:#fff;box-shadow:inset 0 0 0 1px #3b5394}",
"#mlb-pov .card{background:#131a2e;border:1px solid #26304f;border-radius:12px;padding:12px;margin-bottom:10px}",
"#mlb-pov .card h3{margin:0 0 8px;font-size:14px}",
"#mlb-pov .kv{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}",
"#mlb-pov .kv div{background:#1a2340;border-radius:8px;padding:7px 8px;font-size:11px;color:#8d97b8}",
"#mlb-pov .kv b{display:block;font-size:16px;color:#e6ebff}",
"#mlb-pov .tw{overflow-x:auto}",
"#mlb-pov table{width:100%;border-collapse:collapse;font-size:12.5px}",
"#mlb-pov th,#mlb-pov td{padding:6px 6px;border-bottom:1px solid #26304f;text-align:right;white-space:nowrap}",
"#mlb-pov th{color:#8d97b8;font-weight:600}#mlb-pov td:first-child,#mlb-pov th:first-child{text-align:left}",
"#mlb-pov .seg{display:inline-flex;background:#0f1524;border:1px solid #26304f;border-radius:999px;padding:2px;gap:2px;margin-bottom:8px}",
"#mlb-pov .seg button{border:0;background:none;color:#8d97b8;font:700 11.5px system-ui;padding:5px 11px;border-radius:999px;cursor:pointer}",
"#mlb-pov .seg button.on{background:#22305a;color:#fff}",
"#mlb-pov .note{font-size:12px;color:#8d97b8}",
"#mlb-pov .bars{display:flex;gap:3px;align-items:flex-end;height:46px;margin-top:6px}",
"#mlb-pov .bars i{flex:1;background:#4b5a86;border-radius:3px 3px 0 0;min-height:2px}",
"#mlb-pov .bars i.hit{background:#3ddc97}",
"button.mlb-wlbtn{background:#141a30;border:1px solid #26304f;color:#e6ebff;border-radius:99px;padding:5px 11px;font:700 12px system-ui;cursor:pointer}"
].join("\n");
var st=document.createElement("style");st.id="mlb-hub-css";st.textContent=css;document.head.appendChild(st);
document.body.classList.add("mlb-hub");

/* ---------------- 1) shared sidebar ---------------- */
var NAV=[["⚾ Today","#today","index#today"],["👑 HR King","#hrking","index#hrking"],["🎯 Hitter Parlays","#parlays","index#parlays"],["Matchups","#matchups","index#matchups"],["Pitchers","#pitchers","index#pitchers"],["Batted-ball matchups","#batted","index#batted"],["📰 News & Roundup","#news","index#news"],["📋 Game Script","./game-script.html","game-script"],["★ Watchlist","#watch","index#watch"],["📐 Model check (backtest)","#backtest","index#backtest"],["How it works","#method","index#method"]];
if(IS_GS)NAV=NAV.map(function(l){return [l[0],l[1].charAt(0)==="#"?"./"+l[1]:l[1],l[2]]}).concat([["🧭 Game Script Home (all sports)","https://betlab.sportslabshq.com/game-script.html",""]]);
function mountSide(){
  if(document.querySelector(".sl-side"))return;
  window.SLNAV={key:"mlb-lab-sidebar",groups:[["MLB Lab",NAV]]};
  var s=document.createElement("script");s.src="side.js?v=hp1223";document.body.appendChild(s);
}
if(!IS_GS)mountSide();

/* ---------------- data registry ---------------- */
var REG={},REGN={},SLATE=null,HRR=null,NEWS=null,loaded=false,waiters=[];
function add(id,name,o){if(!id||!name)return;id=String(Math.round(+id));if(!/^\d+$/.test(id))return;var r=REG[id]=REG[id]||{id:id,name:name};Object.keys(o||{}).forEach(function(k){if(r[k]==null)r[k]=o[k]});var n=NK(name);if(!REGN[n])REGN[n]=r;else if(REGN[n].id!==id)REGN[n]={ambig:1}}
function J(u){return fetch(u+(u.indexOf("?")>=0?"&":"?")+"v="+Math.floor(Date.now()/3e5)).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
function loadReg(){
  if(IS_GS){loaded=true;return Promise.resolve()}
  return Promise.all(["slate","hr_scores","k_projections","pitchers","hrr","fatigue_case","news"].map(function(k){return J("data/"+k+".json")})).then(function(a){
    var S=a[0],H=a[1],K=a[2],P=a[3],R=a[4],F=a[5];SLATE=S;HRR=R;NEWS=a[6]||null;
    ((H&&H.players)||[]).forEach(function(p){add(p.id,p.name,{team:p.team,opp:p.opp,pk:p.pk,role:"batter",hr:p,home:p.home})});
    ((K&&K.pitchers)||[]).forEach(function(p){add(p.id,p.name,{team:p.team,opp:p.opp,pk:p.pk,role:"pitcher",k:p})});
    if(K&&K.king)add(K.king.id,K.king.name,{team:K.king.team,opp:K.king.opp,pk:K.king.pk,role:"pitcher"});
    ((P&&P.pitchers)||[]).forEach(function(p){add(p.id,p.name,{role:"pitcher",fat:p})});
    if(F)Object.keys(F).forEach(function(n){if(F[n]&&F[n].id)add(F[n].id,n,{role:"pitcher"})});
    if(R){var legs=function(x){((x&&x.legs)||[]).forEach(function(l){add(l.id,l.name,{team:l.team,opp:l.opp,pk:l.pk,role:"batter"})})};
      legs(R.safe);legs(R.rbi);if(R.hotd)add(R.hotd.id,R.hotd.name,{team:R.hotd.team,opp:R.hotd.opp,role:"batter"});
      (R.history||[]).forEach(function(d){legs(d.safe);legs(d.rbi);if(d.hotd)add(d.hotd.id,d.hotd.name,{team:d.hotd.team,opp:d.hotd.opp,role:"batter"})});
      (R.called_it||[]).forEach(function(c){(c.legs||[]).forEach(function(l){if(l.id)add(l.id,l.name,{role:"batter"})})})}
    loaded=true;waiters.forEach(function(f){f()});waiters=[]});
}
function whenLoaded(f){loaded?f():waiters.push(f)}

/* ---------------- 2) player names -> profile ---------------- */
function pidFromImg(el){var im=el&&el.querySelector&&el.querySelector('img[src*="/people/"]');var m=im&&/\/people\/(\d+)\//.exec(im.getAttribute("src")||"");return m?m[1]:null}
function mark(el,id,role){if(!el||el.classList.contains("mlb-pl")||el.closest("#mlb-pov")||el.querySelector("[data-mlb-pl]"))return;el.classList.add("mlb-pl");el.setAttribute("data-mlb-pl",id);if(role)el.setAttribute("data-mlb-role",role);el.setAttribute("tabindex","0");el.setAttribute("role","button");el.setAttribute("title","Open player profile")}
function linkByText(root){root.querySelectorAll("td").forEach(function(el){if(el.classList.contains("mlb-pl")||el.children.length)return;var t=(el.textContent||"").trim();if(!t||t.length>40)return;var r=REGN[NK(t)];if(r&&!r.ambig)mark(el,r.id,r.role)})}
/* News & Roundup: transaction rows carry the player id in data/news.json; wrap that player's name in the row text. */
function linkNews(root){
  if((location.hash.slice(1)||"today").split("/")[0]!=="news"||!NEWS||!NEWS.teams)return;
  var byText={};Object.keys(NEWS.teams).forEach(function(t){(NEWS.teams[t]||[]).forEach(function(x){if(x&&x.pid&&x.player&&x.text)byText[String(x.text).replace(/\s+/g," ").trim()]=x})});
  root.querySelectorAll("div.small").forEach(function(el){
    if(el.querySelector("[data-mlb-pl]")||el.children.length)return;
    var x=byText[(el.textContent||"").replace(/\s+/g," ").trim()];if(!x)return;
    var txt=el.textContent,i=txt.indexOf(x.player);if(i<0)return;
    var sp=document.createElement("span");sp.textContent=x.player;mark(sp,x.pid,null);
    el.textContent="";if(i>0)el.appendChild(document.createTextNode(txt.slice(0,i)));el.appendChild(sp);
    var rest=txt.slice(i+x.player.length);if(rest)el.appendChild(document.createTextNode(rest));
    add(x.pid,x.player,{team:x.team});
  });
}
function enhance(){
  if(IS_GS)return;var root=document.getElementById("app");if(!root)return;
  root.querySelectorAll('a[href^="#hrking/"]').forEach(function(a){var id=a.getAttribute("href").split("/")[1];if(/^\d+$/.test(id))mark(a,id,"batter")});
  root.querySelectorAll('a[href^="#pitchers/"]').forEach(function(a){var id=a.getAttribute("href").split("/")[1];if(/^\d+$/.test(id))mark(a,id,"pitcher")});
  root.querySelectorAll('a[href^="#matchups/"]').forEach(function(a){var id=pidFromImg(a.parentNode);if(id)mark(a,id,"batter")});
  root.querySelectorAll('img.hs[src*="/people/"]').forEach(function(im){var m=/\/people\/(\d+)\//.exec(im.getAttribute("src")||"");if(!m)return;
    var nmEl=null,box=im.nextElementSibling;
    if(box)nmEl=box.matches(".nm,b,a")?box:box.querySelector(".nm,b,a");
    if(!nmEl&&im.parentNode){var p=im.parentNode;nmEl=p.querySelector(".nm")||(p.matches(".leg")?p.querySelector("b"):null)}
    if(!nmEl&&im.parentNode&&im.parentNode.parentNode)nmEl=im.parentNode.parentNode.querySelector(".nm");
    if(nmEl&&!nmEl.classList.contains("mlb-pl")){var r=REG[m[1]];mark(nmEl,m[1],r&&r.role)}});
  linkByText(root);
  try{linkNews(root)}catch(e){console.warn("mlb-hub news",e)}
  if(window.MLBSlip)MLBSlip.ready(function(){addSlipSlots(root)});
}
function addSlipSlots(root){
  if(!window.MLBSlip)return;
  root.querySelectorAll("[data-mlb-pl]").forEach(function(el){
    var host=el.closest("td");if(!host||host.querySelector("[data-mlbslip-slot]"))return;
    var r=REG[el.getAttribute("data-mlb-pl")]||{};var role=el.getAttribute("data-mlb-role")||r.role;
    var name=(el.textContent||"").trim();
    var p=MLBSlip.defaultProp(name,role==="pitcher"?"pitcher":"hitter");if(!p)return;
    var s=document.createElement("span");s.setAttribute("data-mlbslip-slot","");s.style.marginLeft="4px";s.innerHTML=MLBSlip.btn(p);host.appendChild(s)});
}

/* ---------------- profile pop-up ---------------- */
var OV=null,CUR=null,TAB="lab",SPAN=10,LASTFOCUS=null,GL={},PINFO={};
function overlay(){if(OV)return OV;OV=document.createElement("div");OV.id="mlb-pov";OV.setAttribute("role","dialog");OV.setAttribute("aria-modal","true");OV.setAttribute("aria-label","Player profile");
  OV.innerHTML='<div class="pnl"><div class="top"><span class="ttl">⚾ Player profile</span><button type="button" class="x" aria-label="Close player profile">✕ Close</button></div><div class="bd"></div></div>';
  OV.addEventListener("click",function(e){if(e.target===OV||e.target.closest(".x"))closeP()});document.body.appendChild(OV);return OV}
function closeP(){if(OV){OV.classList.remove("open");document.body.style.overflow=""}if(LASTFOCUS&&LASTFOCUS.focus)try{LASTFOCUS.focus()}catch(e){}}
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&OV&&OV.classList.contains("open"))closeP()});
function gameOf(pk){return ((SLATE&&SLATE.games)||[]).find(function(g){return String(g.pk)===String(pk)})||null}
function head(id){return '<img alt="" src="https://img.mlbstatic.com/mlb-photos/image/upload/d_people:generic:headshot:67:current.png/w_160,q_auto:best/v1/people/'+E(id)+'/headshot/67/current">'}
function watchMeta(r){return {sport:"mlb",aid:String(r.id),name:r.name,team:r.team||"",lab:"mlblab"}}
function localW(){try{return JSON.parse(localStorage.getItem("mlblab:watch")||"[]").map(String)}catch(e){return []}}
function isWatched(r){try{if(window.SLTray&&SLTray.isWatched)return SLTray.isWatched(watchMeta(r))||localW().includes(String(r.id));if(window.SLData&&SLData.watch)return SLData.watch.has({kind:"player",sport:"mlb",ref_id:String(r.id)})}catch(e){}return localW().includes(String(r.id))}
function toggleWatch(r){var on;
  try{if(window.SLTray&&SLTray.watch){on=SLTray.watch(watchMeta(r))}else if(window.SLData&&SLData.watch){on=SLData.watch.toggle({kind:"player",sport:"mlb",ref_id:String(r.id),name:r.name,team:r.team||"",lab:"mlblab"})}}catch(e){}
  try{var L=localW(),i=L.indexOf(String(r.id));if(on===undefined){if(i>=0)L.splice(i,1);else L.push(String(r.id))}else if(on&&i<0)L.push(String(r.id));else if(!on&&i>=0)L.splice(i,1);localStorage.setItem("mlblab:watch",JSON.stringify(L))}catch(e){}}
function watchList(){var out=[];try{if(window.SLTray&&SLTray.watchList)out=SLTray.watchList()||[];else if(window.SLData&&SLData.watch)out=SLData.watch.list()||[]}catch(e){}
  out=(out||[]).filter(function(w){return w&&w.sport==="mlb"}).slice();
  localW().forEach(function(id){if(!out.some(function(w){return String(w.ref_id)===String(id)})){var r=REG[String(id)];out.push({sport:"mlb",ref_id:String(id),name:r?r.name:String(id),team:r?r.team:""})}});
  return out}

function openProfile(id,role){
  id=String(id);var r=REG[id]||{id:id,name:"Player "+id,role:role};CUR={r:r,role:role||r.role||"batter"};TAB="lab";SPAN=10;
  LASTFOCUS=document.activeElement;overlay();OV.classList.add("open");document.body.style.overflow="hidden";
  drawProfile();try{OV.querySelector(".x").focus()}catch(e){}
  personInfo(id).then(function(){if(CUR&&CUR.r.id===id&&OV.classList.contains("open"))drawProfile()});
}
function personInfo(id){if(PINFO[id])return Promise.resolve(PINFO[id]);return fetch("https://statsapi.mlb.com/api/v1/people/"+id+"?hydrate=currentTeam").then(function(x){return x.ok?x.json():null}).then(function(d){var p=d&&d.people&&d.people[0];if(p)PINFO[id]=p;return p}).catch(function(){return null})}
function gameLog(id,group,season){var k=id+"|"+group+"|"+season;if(GL[k])return GL[k];
  GL[k]=fetch("https://statsapi.mlb.com/api/v1/people/"+id+"/stats?stats=gameLog,season&group="+group+"&season="+season).then(function(x){return x.ok?x.json():null}).then(function(d){var o={log:[],season:null};((d&&d.stats)||[]).forEach(function(s){if(s.type.displayName==="gameLog")o.log=(s.splits||[]).slice().reverse();if(s.type.displayName==="season"&&s.splits&&s.splits[0])o.season=s.splits[0].stat});return o}).catch(function(){return {log:[],season:null,err:1}});return GL[k]}
function seasonYear(){var d=(SLATE&&(SLATE.date))||"";return +((d||"").slice(0,4))||2026}

function drawProfile(){
  if(!CUR)return;var r=CUR.r,info=PINFO[r.id]||{},bd=OV.querySelector(".bd");
  var pos=info.primaryPosition&&info.primaryPosition.abbreviation;var pit=CUR.role==="pitcher"||pos==="P";CUR.pit=pit;
  var team=r.team||(info.currentTeam&&info.currentTeam.name)||"";
  var g=r.pk?gameOf(r.pk):null;
  var w=isWatched(r);
  var props=window.MLBSlip?MLBSlip.propsFor(info.fullName||r.name):[];
  var mk=[];if(r.pk)mk.push('<a class="pb" href="#matchups/'+E(r.pk)+'" data-mlb-go="1">🎯 Current matchup'+(g?" · "+E(g.away)+" @ "+E(g.home):"")+'</a>');
  if(!pit)mk.push('<a class="pb" href="#hrking/'+E(r.id)+'" data-mlb-go="1">👑 HR King view</a>');else mk.push('<a class="pb" href="#pitchers/'+E(r.id)+'" data-mlb-go="1">⚾ Pitcher view</a>');
  var tabs=[["lab","⚾ MLB Lab"]].concat(props.map(function(p,i){return ["p"+i,p.market+" "+p.line]}));
  if(TAB!=="lab"&&!tabs.some(function(t){return t[0]===TAB}))TAB="lab";
  var h='<div class="hero">'+head(r.id)+'<div style="flex:1;min-width:0"><h2>'+E(info.fullName||r.name)+' <button type="button" class="star'+(w?" on":"")+'" data-mlb-star="1" aria-pressed="'+w+'" title="'+(w?"Remove from":"Add to")+' watchlist">'+(w?"★":"☆")+'</button></h2>'+
    '<div class="m small">'+E(team)+(pos?" · "+E(pos):"")+(info.batSide?" · Bats "+E(info.batSide.code):"")+(info.pitchHand?" · Throws "+E(info.pitchHand.code):"")+(info.currentAge?" · "+E(info.currentAge)+" yrs":"")+'</div>'+
    (r.opp?'<div class="small" style="margin-top:3px">'+(r.home?"vs ":"@ ")+E(r.opp)+(g?" · "+E(g.desc||"")+(g.status?" · "+E(g.status):""):"")+'</div>':"")+
    '<div class="acts"><span data-mlbslip-prof="'+E(info.fullName||r.name)+'" data-role="'+(pit?"pitcher":"hitter")+'"></span>'+mk.join("")+'</div></div></div>';
  h+='<div class="tabs" role="tablist" aria-label="Profile views">'+tabs.map(function(t){return '<button type="button" role="tab" data-mlb-tab="'+t[0]+'" class="'+(TAB===t[0]?"on":"")+'" aria-selected="'+(TAB===t[0])+'">'+E(t[1])+'</button>'}).join("")+'</div>';
  h+='<div id="mlb-pbody"><div class="card m">Loading…</div></div>';
  bd.innerHTML=h;fillSlipProf();drawBody(props);
}
function fillSlipProf(){var s=OV&&OV.querySelector("[data-mlbslip-prof]");if(!s)return;if(!window.MLBSlip){s.innerHTML="";return}MLBSlip.ready(function(){var p=MLBSlip.defaultProp(s.getAttribute("data-mlbslip-prof"),s.dataset.role);s.innerHTML=MLBSlip.btn(p)||'<span class="note">No Bet Lab line posted for this player right now</span>'})}
function drawBody(props){
  var box=OV.querySelector("#mlb-pbody");if(!box)return;var r=CUR.r,pit=CUR.pit;
  if(TAB!=="lab"){var p=props[+TAB.slice(1)];box.innerHTML=propHTML(p,pit);return}
  var season=seasonYear();
  box.innerHTML='<div class="card m">Loading official MLB stats…</div>';
  gameLog(r.id,pit?"pitching":"hitting",season).then(function(D){
    if(!CUR||CUR.r!==r||TAB!=="lab"||!OV.classList.contains("open"))return;
    var log=D.log||[],h="";
    if(D.err){box.innerHTML='<div class="card m">Official MLB stats are not available right now.</div>';return}
    if(!pit&&r.hr){var p=r.hr;h+='<div class="card"><h3>💣 Home Run Score <span class="m small">slate</span></h3><div class="kv"><div>HR Score<b>'+E(p.score)+'</b></div><div>1+ HR chance<b>'+pct(p.p_hr,1)+'</b></div><div>Barrel %<b>'+pct(p.feats&&p.feats.barrel,1)+'</b></div><div>Exit velo<b>'+f1(p.feats&&p.feats.ev,1)+'</b></div><div>Batting spot<b>'+E(p.spot||"–")+'</b></div><div>vs SP<b style="font-size:12px">'+E((p.pitcher&&p.pitcher.name)||"TBD")+'</b></div></div></div>'}
    if(pit&&r.k){var k=r.k;h+='<div class="card"><h3>⚾ Strikeout projection <span class="m small">slate</span></h3><div class="kv"><div>Projected K<b>'+f1(k.proj_k,1)+'</b></div><div>Line<b>'+E(k.line!=null?k.line:"–")+'</b></div><div>Over chance<b>'+pct(k.p_over,0)+'</b></div><div>Expected IP<b>'+f1(k.exp_ip,1)+'</b></div><div>K%<b>'+pct(k.feats&&k.feats.k_rate,1)+'</b></div><div>Whiff %<b>'+pct(k.feats&&k.feats.whiff,1)+'</b></div></div></div>'}
    var S=D.season;
    if(S){h+='<div class="card"><h3>Season '+season+'</h3><div class="kv">'+(pit?'<div>G / GS<b>'+(S.gamesPlayed!=null?S.gamesPlayed:"–")+' / '+(S.gamesStarted!=null?S.gamesStarted:"–")+'</b></div><div>IP<b>'+E(S.inningsPitched||"–")+'</b></div><div>ERA<b>'+E(S.era||"–")+'</b></div><div>WHIP<b>'+E(S.whip||"–")+'</b></div><div>K<b>'+(S.strikeOuts!=null?S.strikeOuts:"–")+'</b></div><div>BB<b>'+(S.baseOnBalls!=null?S.baseOnBalls:"–")+'</b></div>':'<div>G<b>'+(S.gamesPlayed!=null?S.gamesPlayed:"–")+'</b></div><div>AVG<b>'+E(S.avg||"–")+'</b></div><div>OPS<b>'+E(S.ops||"–")+'</b></div><div>HR<b>'+(S.homeRuns!=null?S.homeRuns:"–")+'</b></div><div>RBI<b>'+(S.rbi!=null?S.rbi:"–")+'</b></div><div>R<b>'+(S.runs!=null?S.runs:"–")+'</b></div><div>H<b>'+(S.hits!=null?S.hits:"–")+'</b></div><div>SB<b>'+(S.stolenBases!=null?S.stolenBases:"–")+'</b></div>')+'</div></div>'}
    var win=function(n){var a=log.slice(0,n);if(!a.length)return null;var s=function(k){return a.reduce(function(t,x){return t+(+x.stat[k]||0)},0)};
      if(pit){var outs=a.reduce(function(t,x){var v=String(x.stat.inningsPitched||"0").split(".");return t+(+v[0]||0)*3+(+v[1]||0)},0);return {n:a.length,ip:(Math.floor(outs/3))+"."+(outs%3),k:s("strikeOuts"),er:s("earnedRuns"),bb:s("baseOnBalls"),h:s("hits")}}
      var ab=s("atBats");return {n:a.length,avg:ab?s("hits")/ab:null,h:s("hits"),hr:s("homeRuns"),rbi:s("rbi"),r:s("runs"),hrr:s("hits")+s("runs")+s("rbi")}};
    var row=function(lab,w){if(!w)return '<tr><td>'+lab+'</td><td colspan="7" class="m">No games</td></tr>';return pit?'<tr><td><b>'+lab+'</b></td><td>'+w.n+'</td><td>'+w.ip+'</td><td><b>'+w.k+'</b></td><td>'+f1(w.k/w.n,1)+'</td><td>'+w.er+'</td><td>'+w.bb+'</td><td>'+w.h+'</td></tr>':'<tr><td><b>'+lab+'</b></td><td>'+w.n+'</td><td>'+(w.avg==null?"–":w.avg.toFixed(3).replace(/^0/,""))+'</td><td>'+w.h+'</td><td>'+w.hr+'</td><td>'+w.rbi+'</td><td>'+w.r+'</td><td><b>'+w.hrr+'</b></td></tr>'};
    h+='<div class="card"><h3>Form</h3><div class="tw"><table><thead><tr>'+(pit?'<th>Span</th><th>G</th><th>IP</th><th>K</th><th>K/G</th><th>ER</th><th>BB</th><th>H</th>':'<th>Span</th><th>G</th><th>AVG</th><th>H</th><th>HR</th><th>RBI</th><th>R</th><th>H+R+RBI</th>')+'</tr></thead><tbody>'+row("Last 5",win(5))+row("Last 10",win(10))+row("Last 20",win(20))+'</tbody></table></div></div>';
    var lg=log.slice(0,SPAN);
    h+='<div class="card"><h3>Game log</h3><div class="seg" role="group" aria-label="Game log length">'+[5,10,20].map(function(n){return '<button type="button" data-mlb-span="'+n+'" class="'+(SPAN===n?"on":"")+'">Last '+n+'</button>'}).join("")+'</div>'+
      (lg.length?'<div class="tw"><table><thead><tr>'+(pit?'<th>Date</th><th>Opp</th><th>IP</th><th>H</th><th>ER</th><th>BB</th><th>K</th><th>Pitches</th>':'<th>Date</th><th>Opp</th><th>AB</th><th>H</th><th>HR</th><th>RBI</th><th>R</th><th>H+R+RBI</th>')+'</tr></thead><tbody>'+lg.map(function(x){var s=x.stat,o=(x.isHome?"vs ":"@ ")+E((x.opponent&&x.opponent.name)||"");return pit?'<tr><td>'+E(x.date)+'</td><td>'+o+'</td><td>'+E(s.inningsPitched||"–")+'</td><td>'+(s.hits!=null?s.hits:"–")+'</td><td>'+(s.earnedRuns!=null?s.earnedRuns:"–")+'</td><td>'+(s.baseOnBalls!=null?s.baseOnBalls:"–")+'</td><td><b>'+(s.strikeOuts!=null?s.strikeOuts:"–")+'</b></td><td>'+(s.numberOfPitches!=null?s.numberOfPitches:(s.pitchesThrown!=null?s.pitchesThrown:"–"))+'</td></tr>':'<tr><td>'+E(x.date)+'</td><td>'+o+'</td><td>'+(s.atBats!=null?s.atBats:"–")+'</td><td>'+(s.hits!=null?s.hits:"–")+'</td><td>'+(s.homeRuns!=null?s.homeRuns:"–")+'</td><td>'+(s.rbi!=null?s.rbi:"–")+'</td><td>'+(s.runs!=null?s.runs:"–")+'</td><td><b>'+((+s.hits||0)+(+s.runs||0)+(+s.rbi||0))+'</b></td></tr>'}).join("")+'</tbody></table></div>':'<div class="m small">No games logged for '+season+'.</div>')+'</div>';
    h+='<p class="note">Stats from official MLB game logs ('+season+'). Estimates, not guarantees.</p>';
    box.innerHTML=h;
  });
}
var STAT={"Hits":["hits"],"Doubles Hit":["doubles"],"Home Runs":["homeRuns"],"Runs Scored":["runs"],"RBIs":["rbi"],"Walks (Batter)":["baseOnBalls"],"Bases":["totalBases"],"Total Bases":["totalBases"],"Stolen Bases":["stolenBases"],"Hits + Runs + RBIs":["hits","runs","rbi"],"Strikeouts":["strikeOuts"],"Hits Allowed":["hits"],"Walks Allowed":["baseOnBalls"],"Earned Runs":["earnedRuns"]};
function statVal(p,s){if(p.market==="Outs Recorded"){var v=String(s.inningsPitched||"0").split(".");return (+v[0]||0)*3+(+v[1]||0)}if(p.market==="Singles Hit")return (+s.hits||0)-(+s.doubles||0)-(+s.triples||0)-(+s.homeRuns||0);var ks=STAT[p.market];if(!ks)return null;return ks.reduce(function(t,k){return t+(+s[k]||0)},0)}
function propHTML(p,pit){
  if(!p)return '<div class="card m">This prop is not posted right now.</div>';
  var x=p.x||{},hrate=function(a){return a&&a[1]?a[0]+"/"+a[1]+" · "+Math.round(100*a[0]/a[1])+"%":"–"};
  var am=function(o){return o==null?"–":(o>0?"+"+o:String(o))};
  var h='<div class="card"><h3>'+E(p.market)+' <span class="m small">line '+E(p.line)+'</span></h3><div class="kv"><div>Over price<b>'+am(p.ov)+'</b></div>'+(p.un!=null?'<div>Under price<b>'+am(p.un)+'</b></div>':"")+'<div>Season hit rate<b style="font-size:13px">'+hrate(x.szn)+'</b></div><div>Last 10<b style="font-size:13px">'+hrate(x.l10)+'</b></div><div>Last 5<b style="font-size:13px">'+hrate(x.l5)+'</b></div>'+(x.h2h&&x.h2h[1]?'<div>vs opponent<b style="font-size:13px">'+hrate(x.h2h)+'</b></div>':"")+'</div>'+
    '<div class="acts" style="margin-top:10px">'+((window.MLBSlip&&MLBSlip.btn(p))||"")+'<span class="note">'+E(p.team||"")+' '+E(p.opp||"")+'</span></div></div>';
  h+='<div class="card" id="mlb-prop-log"><h3>Recent games vs this line</h3><div class="m small">Loading official game log…</div></div>';
  var pitching=pit||/Strikeouts|Allowed|Recorded|Earned/.test(p.market);
  gameLog(CUR.r.id,pitching?"pitching":"hitting",seasonYear()).then(function(D){
    var box=OV&&OV.querySelector("#mlb-prop-log");if(!box)return;var lg=(D.log||[]).slice(0,10);
    var vals=lg.map(function(g){return statVal(p,g.stat)});
    if(!lg.length||vals.every(function(v){return v==null})){box.innerHTML='<h3>Recent games</h3><div class="m small">No game log available for this market.</div>';return}
    var mx=Math.max.apply(null,vals.map(function(v){return v||0}).concat([+p.line+1,1]));
    var over=vals.filter(function(v){return v!=null&&v>+p.line}).length;
    box.innerHTML='<h3>Last '+lg.length+' games vs '+E(p.market)+' '+E(p.line)+'</h3><div class="note">Over the line in <b>'+over+'</b> of '+lg.length+'</div><div class="bars" aria-hidden="true">'+vals.slice().reverse().map(function(v){return '<i class="'+(v>+p.line?"hit":"")+'" style="height:'+Math.round(100*(v||0)/mx)+'%"></i>'}).join("")+'</div><div class="tw" style="margin-top:8px"><table><thead><tr><th>Date</th><th>Opp</th><th>'+E(p.market)+'</th><th>vs line</th></tr></thead><tbody>'+lg.map(function(g,i){var v=vals[i];return '<tr><td>'+E(g.date)+'</td><td>'+(g.isHome?"vs ":"@ ")+E((g.opponent&&g.opponent.name)||"")+'</td><td><b>'+(v==null?"–":v)+'</b></td><td style="color:'+(v>+p.line?"#3ddc97":"#ff6b7a")+'">'+(v==null?"–":v>+p.line?"Over":"Under")+'</td></tr>'}).join("")+'</tbody></table></div>'});
  return h;
}

document.addEventListener("click",function(e){
  var t=e.target;if(!t||!t.closest)return;
  var star=t.closest("[data-mlb-star]");if(star&&CUR){e.preventDefault();toggleWatch(CUR.r);drawProfile();if(location.hash==="#watch")renderWatch();return}
  var tb=t.closest("[data-mlb-tab]");if(tb){e.preventDefault();TAB=tb.getAttribute("data-mlb-tab");drawProfile();return}
  var sp=t.closest("[data-mlb-span]");if(sp){e.preventDefault();SPAN=+sp.getAttribute("data-mlb-span");drawBody([]);return}
  var go=t.closest("[data-mlb-go]");if(go){closeP();return}
  if(t.closest("[data-mlbslk],[data-mlb-tail],.sl-tail-btn"))return;
  var pl=t.closest("[data-mlb-pl]");if(pl){e.preventDefault();e.stopPropagation();openProfile(pl.getAttribute("data-mlb-pl"),pl.getAttribute("data-mlb-role"));return}
  var wl=t.closest("[data-mlb-wl]");if(wl){e.preventDefault();openProfile(wl.getAttribute("data-mlb-wl"));return}
},true);
document.addEventListener("keydown",function(e){if(e.key!=="Enter"&&e.key!==" ")return;var pl=e.target&&e.target.closest&&e.target.closest("[data-mlb-pl]");if(pl){e.preventDefault();openProfile(pl.getAttribute("data-mlb-pl"),pl.getAttribute("data-mlb-role"))}});
document.addEventListener("sl:watch",function(){if(OV&&OV.classList.contains("open"))drawProfile();if(location.hash==="#watch")renderWatch()});

/* ---------------- watchlist view ---------------- */
function renderWatch(){
  var app=document.getElementById("app");if(!app)return;
  var L=watchList();
  app.innerHTML='<h2>★ Watchlist</h2><div class="card">'+(L.length?'<div class="tw"><table><thead><tr><th class="l">Player</th><th>Team</th><th></th></tr></thead><tbody>'+L.map(function(w){var r=REG[String(w.ref_id)];return '<tr><td class="l"><span class="mlb-pl" data-mlb-pl="'+E(w.ref_id)+'" tabindex="0" role="button">'+E(w.name||(r&&r.name)||w.ref_id)+'</span></td><td>'+E(w.team||(r&&r.team)||"")+'</td><td><button type="button" class="mlb-wlbtn" data-mlb-wl="'+E(w.ref_id)+'">Open profile</button></td></tr>'}).join("")+'</tbody></table></div>':'<div class="m">No MLB players on your watchlist yet. Open any player profile and tap ☆ to add one.</div>')+'</div><p class="small m">This is the shared Sports Labs watchlist, the same one shown across the labs.</p>';
  document.querySelectorAll("#nav a").forEach(function(a){a.classList.remove("on")});
}
window.addEventListener("hashchange",function(){if(location.hash==="#watch")whenLoaded(function(){setTimeout(renderWatch,0)})});

/* ---------------- 3) live-game status badges ---------------- */
var LIVE=null,LIVET=0;
function liveSched(){var now=Date.now();if(LIVE&&now-LIVET<6e4)return Promise.resolve(LIVE);var d=(SLATE&&SLATE.date)||todayET();LIVET=now;
  return fetch("https://statsapi.mlb.com/api/v1/schedule?sportId=1&date="+d+"&hydrate=linescore").then(function(r){return r.ok?r.json():null}).then(function(j){var m={};(((j||{}).dates||[])[0]||{games:[]}).games.forEach(function(g){m[g.gamePk]=g});LIVE=m;return m}).catch(function(){return LIVE||{}})}
function badgeHTML(g,lg){
  var stt=(lg&&lg.status)||{},abs=stt.abstractGameState,det=stt.detailedState||g.status||"";
  if(/postponed|suspended|cancelled|delayed/i.test(det))return '<span class="mlb-live off">'+E(det)+'</span>';
  var sc=lg&&lg.teams&&lg.teams.away&&lg.teams.away.score!=null?lg.teams.away.score+"–"+lg.teams.home.score:(g.score&&g.score.length===2?Math.round(g.score[1])+"–"+Math.round(g.score[0]):"");
  if(abs==="Live"||/in progress/i.test(det)){var ls=lg&&lg.linescore,inn=ls&&ls.inning?((ls.inningState||"")+" "+ls.inning).trim():"";return '<span class="mlb-live live"><i></i>LIVE'+(inn?" · "+E(inn):"")+(sc?" · "+E(sc):"")+'</span>'}
  if(abs==="Final"||/final|game over|completed/i.test(det))return '<span class="mlb-live final">Final'+(sc?" · "+E(sc):"")+'</span>';
  return '<span class="mlb-live">'+E(det||"Scheduled")+'</span>';
}
function badges(){
  if(IS_GS||!SLATE||!(SLATE.games||[]).length)return;var app=document.getElementById("app");if(!app)return;
  var v=(location.hash.slice(1)||"today").split("/")[0];if(["today","matchups"].indexOf(v)<0)return;
  liveSched().then(function(m){
    if(v==="matchups"){var pk=(location.hash.split("/")[1])||SLATE.games[0].pk;var g=gameOf(pk);var tabs=app.querySelector(".tabs");var card=tabs&&tabs.nextElementSibling;if(g&&card&&!card.querySelector(".mlb-live")){var host=card.querySelector("b")||card;host.insertAdjacentHTML("afterend",badgeHTML(g,m[g.pk]))}return}
    var cards=[].slice.call(app.querySelectorAll(".card"));
    SLATE.games.forEach(function(g){var lab=g.away+" @ "+g.home;var c=cards.find(function(c){var h=c.querySelector("h2,h3");return h&&h.textContent.indexOf(lab)>=0});
      if(c){if(!c.querySelector(".mlb-live"))c.querySelector("h2,h3").insertAdjacentHTML("beforeend",badgeHTML(g,m[g.pk]));return}
      var gm=[].slice.call(app.querySelectorAll(".gm")).find(function(x){return (x.textContent||"").replace(/\s+/g," ").indexOf(lab)>=0});
      if(gm&&!gm.querySelector(".mlb-live"))gm.insertAdjacentHTML("beforeend",badgeHTML(g,m[g.pk]))});
  });
}

/* ---------------- 4) results at the bottom ---------------- */
var RES_OPEN=false;
function recOf(o){o=o||{};var w=+o.w||0,l=+o.l||0,n=w+l;return '<b>'+w+'–'+l+'</b><small>'+(n?Math.round(100*w/n)+"% hit":"no graded results yet")+'</small>'}
function results(){
  if(IS_GS)return;if((location.hash.slice(1)||"today").split("/")[0]!=="parlays")return;
  var app=document.getElementById("app");if(!app||app.querySelector("details.mlb-res"))return;
  var cards=[].slice.call(app.children).filter(function(c){return c.classList&&c.classList.contains("card")});
  var rec=cards.find(function(c){var h=c.querySelector("h3");return h&&/^Running record/.test(h.textContent.trim())});
  var hist=cards.find(function(c){var h=c.querySelector("h3");return h&&h.textContent.trim()==="History"});
  if(!rec&&!hist)return;
  var d=document.createElement("details");d.className="mlb-res";d.id="mlb-results";if(RES_OPEN)d.open=true;
  var R=HRR&&HRR.record,chips="";
  if(R&&R.safe&&R.rbi&&R.hotd){chips='<div class="mlb-cnt">'+
    '<div><span>H+R+RBI parlays</span>'+recOf(R.safe.parlays)+'</div>'+
    '<div><span>H+R+RBI legs</span>'+recOf(R.safe.legs)+'</div>'+
    '<div><span>RBI parlays</span>'+recOf(R.rbi.parlays)+'</div>'+
    '<div><span>RBI legs</span>'+recOf(R.rbi.legs)+'</div>'+
    '<div><span>Hitter of the Day</span>'+recOf(R.hotd)+'</div></div>'}
  d.innerHTML='<summary>📊 Results &amp; Accuracy <span class="sub">graded nightly from official box scores · started Oct 15, 2026</span><span class="car" aria-hidden="true"></span></summary>'+chips+'<div class="in"></div>';
  var inn=d.querySelector(".in");
  if(rec)inn.appendChild(rec);
  if(hist)inn.appendChild(hist);
  app.appendChild(d);
  d.addEventListener("toggle",function(){RES_OPEN=d.open});
}

/* ---------------- 6) Game Script history date cap ---------------- */
function capDates(){
  if(!IS_GS)return;var t=todayET();
  document.querySelectorAll("#sl-gs select[data-hday], #sl-gs select[data-gsf='d']").forEach(function(s){var reset=false;[].slice.call(s.options).forEach(function(o){if(/^\d{4}-\d\d-\d\d$/.test(o.value)&&o.value>t){if(o.selected)reset=true;o.remove()}});
    if(reset){s.value="";s.dispatchEvent(new Event("change",{bubbles:true}))}});
}

/* ---------------- observe renders ---------------- */
var pend=0;
function refresh(){pend=0;whenLoaded(function(){if(IS_GS){capDates();return}try{enhance()}catch(e){console.warn("mlb-hub enhance",e)}try{results()}catch(e){console.warn("mlb-hub results",e)}try{badges()}catch(e){console.warn("mlb-hub badges",e)}if(location.hash==="#watch")renderWatch()})}
function schedule(){if(pend)return;pend=setTimeout(refresh,60)}
new MutationObserver(function(ms){if(ms.some(function(m){return [].slice.call(m.addedNodes).some(function(n){return n.nodeType===1&&!(n.closest&&n.closest("#mlb-pov"))&&n.id!=="mlb-pov"})}))schedule()}).observe(document.documentElement,{childList:true,subtree:true});
window.addEventListener("hashchange",schedule);
loadReg().then(schedule);
if(window.MLBSlip)MLBSlip.ready(function(){schedule();if(OV&&OV.classList.contains("open"))drawProfile()});
if(!IS_GS)setInterval(function(){LIVE=null;badges()},120000);
window.MLBHub={open:openProfile,watch:watchList,registry:function(){return REG}};
})();
