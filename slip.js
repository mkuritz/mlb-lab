/* MLB Lab -> Bet Lab shared slip (additive preview, modeled on NHL Lab slip.js).
   MLB Lab highlights map to Bet Lab's MLB props by player name + market (+ line), then hand off to Bet Lab's slip as mlb~aid|market.
   Only lines Bet Lab already posts are offered; this file never creates a line, price or odds. */
(function(){
if(window.MLBSlip)return;
const LS="mlblab:slip";
const nm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z]/g,"");
let PROPS=null,BYN={},Q=[],ready=[];
try{Q=JSON.parse(localStorage.getItem(LS)||"[]");if(!Array.isArray(Q))Q=[]}catch(e){Q=[]}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(Q))}catch(e){}bar();paint()};
const loading=fetch("https://betlab.sportslabshq.com/data/props_mlb.json?t="+Date.now()).then(r=>r.ok?r.json():[]).then(d=>{PROPS=Array.isArray(d)?d:[];BYN={};PROPS.forEach(p=>{const k=nm(p.player);(BYN[k]=BYN[k]||[]).push(p)});ready.forEach(f=>{try{f()}catch(e){}});paint()}).catch(()=>{PROPS=[];ready.forEach(f=>{try{f()}catch(e){}});paint()});
const E=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function propsFor(name){return BYN[nm(name)]||[]}
function find(name,market,line){const L=propsFor(name).filter(p=>p.market===market);if(!L.length)return null;if(line!=null){const m=L.find(p=>+p.line===+line);if(m)return m}return L[0]}
function keyOf(p){return p.aid+"|"+p.market}
function btn(p){if(!p)return"";const key=keyOf(p),on=Q.includes(key);
 return `<button type="button" class="slbtn${on?" on":""}" data-mlbslk="${E(key)}" data-mkt="${E(p.market)}" data-line="${E(p.line)}" title="${on?"Remove from":"Add to"} bet slip: ${E(p.market)} ${E(p.line)}">${on?"✓ In slip":"+ Slip"}<span class="slbtn-m"> · ${E(shortM(p.market))} ${E(p.line)}</span></button>`}
function shortM(m){return {"Hits + Runs + RBIs":"H+R+RBI","Home Runs":"HR","Strikeouts":"K","Runs Scored":"Runs","Walks (Batter)":"Walks","Doubles Hit":"Doubles","Singles Hit":"Singles"}[m]||m}
/* default market per role: hitter -> Hits + Runs + RBIs (fallback Hits, Home Runs); pitcher -> Strikeouts */
function defaultProp(name,role){const order=role==="pitcher"?["Strikeouts","Outs Recorded","Hits Allowed"]:["Hits + Runs + RBIs","Hits","Home Runs"];for(const m of order){const p=find(name,m);if(p)return p}return null}
window.MLBSlip={ready:f=>{if(PROPS)f();else ready.push(f)},loaded:()=>PROPS!==null,propsFor,find,defaultProp,btn,keyOf,
 slipBtn:function(name,market,line){return btn(find(name,market,line))},
 has:k=>Q.includes(k),count:()=>Q.length,list:()=>Q.slice()};
function link(){return"https://betlab.sportslabshq.com/index.html#slip="+encodeURIComponent(Q.map(k=>"mlb~"+k).join(","))+"&add=1"}
function bar(){let b=document.getElementById("slbar-mlb");if(!b){b=document.createElement("div");b.id="slbar-mlb";document.body.appendChild(b)}
 b.hidden=!Q.length;if(!Q.length)return;
 b.innerHTML=`<a class="slbar-link" href="${link()}" target="_blank" rel="noopener"><span class="slbar-cnt">${Q.length}</span><span>in Slip · Open Bet Lab ↗</span></a><button type="button" class="slbar-clr" data-mlbsl-clear="1" title="Clear slip" aria-label="Clear slip">✕</button>`}
function paint(){document.querySelectorAll("[data-mlbslk]").forEach(x=>{const on=Q.includes(x.dataset.mlbslk);x.classList.toggle("on",on);const m=x.querySelector(".slbtn-m");x.childNodes[0].nodeValue=on?"✓ In slip":"+ Slip";if(m)m.textContent=m.textContent});
 document.querySelectorAll("[data-mlbslip-slot]").forEach(s=>{const p=find(s.dataset.name,s.dataset.market||undefined,s.dataset.line||null)||(!s.dataset.market?defaultProp(s.dataset.name,s.dataset.role):null);const h=btn(p);if(s.innerHTML!==h)s.innerHTML=h})}
document.addEventListener("click",e=>{
 const clr=e.target.closest("[data-mlbsl-clear]");
 if(clr){e.preventDefault();e.stopPropagation();Q.length=0;save();return}
 const b=e.target.closest("[data-mlbslk]");if(!b)return;e.preventDefault();e.stopPropagation();const k=b.dataset.mlbslk,i=Q.indexOf(k);
 if(i>=0)Q.splice(i,1);else Q.push(k);save()},true);
const st=document.createElement("style");st.textContent=`.slbtn{font:700 11px/1.2 system-ui,sans-serif;padding:4px 9px;border-radius:99px;border:1px solid #3ddc97;background:#3ddc9718;color:#3ddc97;cursor:pointer;white-space:nowrap;transition:all .15s}.slbtn:hover{background:#3ddc9730}.slbtn.on{background:#3ddc97;color:#062016}.slbtn-m{font-weight:600;opacity:.85}
#slbar-mlb{position:fixed;left:50%;transform:translateX(-50%);bottom:12px;z-index:60;display:inline-flex;align-items:center;gap:6px;background:rgba(15,23,42,.95);backdrop-filter:blur(10px);border:1px solid rgba(61,220,151,.55);color:#e6ebff;font:700 11.5px/1 system-ui,sans-serif;padding:5px 8px 5px 6px;border-radius:99px;box-shadow:0 4px 16px rgba(0,0,0,.5)}#slbar-mlb[hidden]{display:none!important}#slbar-mlb .slbar-link{display:inline-flex;align-items:center;gap:6px;color:#e6ebff;text-decoration:none}#slbar-mlb .slbar-cnt{display:inline-flex;align-items:center;justify-content:center;background:#3ddc97;color:#062016;font-weight:800;font-size:10.5px;min-width:18px;height:18px;padding:0 5px;border-radius:99px}#slbar-mlb .slbar-clr{background:rgba(255,255,255,.08);border:0;color:#8d97b8;cursor:pointer;width:18px;height:18px;border-radius:50%;font-size:10px;display:inline-flex;align-items:center;justify-content:center;padding:0}`;
document.head.appendChild(st);
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",bar):bar();
})();
