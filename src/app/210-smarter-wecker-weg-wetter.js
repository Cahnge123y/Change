/* ============ Smarter Wecker, Weg & Wetter ============ */
const MODES={oev:"ÖV (Bus/Zug)",auto:"Auto",velo:"Velo",fuss:"Zu Fuss"};
let WX=null,LIVE={};
const WXC=c=>c==null?["–","?"]:c===0?["Sonnig","sun"]:c<=2?["Leicht bewölkt","partly"]:c===3?["Bewölkt","cloud"]:c<=48?["Nebel","fog"]:c<=57?["Niesel","rain"]:c<=67?["Regen","rain"]:c<=77?["Schnee","snow"]:c<=82?["Schauer","rain"]:c<=86?["Schneeschauer","snow"]:["Gewitter","storm"];
const WXI={sun:'<svg viewBox="0 0 24 24" fill="none" stroke="#E0A030" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="#F3C04C" stroke="none"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
 partly:'<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><circle cx="9" cy="9" r="3.5" fill="#F3C04C"/><path d="M8 19h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.4A3 3 0 0 0 8 19z" fill="var(--surface)" stroke="var(--muted)" stroke-width="1.6"/></svg>',
 cloud:'<svg viewBox="0 0 24 24" fill="none"><path d="M7 19h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.8A3.3 3.3 0 0 0 7 19z" fill="var(--surface-2)" stroke="var(--muted)" stroke-width="1.6"/></svg>',
 fog:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-width="1.8" stroke-linecap="round"><path d="M4 9h16M6 13h12M4 17h16"/></svg>',
 rain:'<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M7 15h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.8A3.3 3.3 0 0 0 7 15z" fill="var(--surface-2)" stroke="var(--muted)" stroke-width="1.6"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5" stroke="#3B82F6" stroke-width="1.8"/></svg>',
 snow:'<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M7 15h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.8A3.3 3.3 0 0 0 7 15z" fill="var(--surface-2)" stroke="var(--muted)" stroke-width="1.6"/><path d="M8 19h.01M12 20h.01M16 19h.01" stroke="#7FB3E8" stroke-width="3"/></svg>',
 storm:'<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.8A3.3 3.3 0 0 0 7 14z" fill="var(--surface-2)" stroke="var(--muted)" stroke-width="1.6"/><path d="M12 15l-2 4h3l-2 3.5" stroke="#E0A030" stroke-width="1.8"/></svg>',
 "?":'<svg viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-width="1.6"><path d="M7 19h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.8A3.3 3.3 0 0 0 7 19z"/></svg>'};
function wxPlace(){const p=P();return p.city||p.home||""}
async function loadWeather(force){
  if(!window.KompassNative||!window.KompassNative.weather){renderWx();return}
  const pl=wxPlace();if(!pl){renderWx();return}
  if(!force&&WX&&WX.place===pl&&Date.now()-WX.t<30*60000){renderWx();return}
  try{const w=await window.KompassNative.weather(pl);if(w){WX=Object.assign(w,{place:pl,t:Date.now()});renderWx();if(tab==="heute"&&!sheetOpen)render()}}catch(e){renderWx()}
}
function wxAt(d,min){if(!WX||!WX.hourly)return null;const k=iso(d)+"T"+pad(Math.floor(min/60)%24)+":00";const i=WX.hourly.time.indexOf(k);if(i<0)return null;return{temp:WX.hourly.temperature_2m[i],rain:WX.hourly.precipitation_probability[i],code:WX.hourly.weather_code[i]}}
function renderWx(){const el=$("#wx");if(!el)return;const pl=wxPlace();
  if(WX&&WX.current){const c=WXC(WX.current.weather_code);el.innerHTML=`<button class="wxchip" data-act="wx" aria-label="Wetter: ${c[0]}, ${Math.round(WX.current.temperature_2m)} Grad">${WXI[c[1]]}<b class="num">${Math.round(WX.current.temperature_2m)}°</b></button>`;el.hidden=false;return}
  el.innerHTML=`<a class="wxchip" href="${esc("https://www.google.com/search?q="+encodeURIComponent("Wetter "+(pl||"")))}" target="_blank" rel="noopener" aria-label="Wetter öffnen">${WXI.partly}<b>Wetter</b></a>`;el.hidden=false}
function weatherCard(){if(!WX||!WX.daily)return"";const d=today();const c=WXC(WX.current.weather_code);const mx=Math.round(WX.daily.temperature_2m_max[0]),mn=Math.round(WX.daily.temperature_2m_min[0]),rp=WX.daily.precipitation_probability_max[0];
  const tips=[];const rainH=[];for(let h=6;h<22;h++){const x=wxAt(d,h*60);if(x&&x.rain>=50)rainH.push(h)}
  if(rainH.length)tips.push(`Regen wahrscheinlich ab ${rainH[0]}:00 – Schirm oder Regenjacke mitnehmen.`);
  if(mx>=28)tips.push("Heiss: Training früh am Morgen oder am Abend, viel trinken, Sonnencreme.");
  if(mn<=2)tips.push("Glatteisgefahr am Morgen – mehr Zeit für den Weg einplanen.");
  if(!tips.length)tips.push(mx>=15&&rp<30?"Gutes Wetter für Training draussen.":"Kein besonderes Wetter heute.");
  return`<div class="section"><div class="card row" style="gap:14px;flex-wrap:nowrap;align-items:center"><div class="wxbig">${WXI[c[1]]}</div><div style="min-width:0"><b>${c[0]} · ${Math.round(WX.current.temperature_2m)}°</b><span class="small muted" style="display:block">${esc(WX.place)} · ${mn}° bis ${mx}° · Regen ${rp??0} %</span><span class="small" style="display:block;margin-top:4px">${esc(tips.join(" "))}</span></div></div></div>`}
/* Wecker */
function firstAppt(d){const di=dayInfo(d);let t=null,what="";if(di.type!=="frei"&&di.start){t=toMin(di.start);what=di.type==="schule"?"Schule":di.type==="homeoffice"?"Homeoffice":"Arbeit"}
  (S&&S.events?eventsOn(d):[]).forEach(e=>{if(e.time){const m=toMin(e.time);if(t==null||m<t){t=m;what=e.title}}});return t==null?null:{t,what,ho:di.type==="homeoffice"}}
function weatherExtra(d,at){const p=P();if(!["auto","velo","fuss"].includes(p.commuteMode||"oev"))return 0;const x=wxAt(d,at);if(!x)return 0;const base=+p.commuteMin||0;
  if([71,73,75,77,85,86].includes(x.code))return Math.round(base*(p.commuteMode==="auto"?.35:.25));if(x.rain>=60)return Math.round(base*(p.commuteMode==="auto"?.15:.1));return 0}
function commuteFor(d,arrive){const p=P();const base=+p.commuteMin||0;const lv=LIVE[iso(d)];
  if(lv&&lv.min!=null)return{min:Math.max(lv.min,1),note:lv.note||"",live:true};
  const wx=arrive!=null?weatherExtra(d,arrive-base):0;return{min:base+wx,note:wx?`+${wx} min wegen Wetter`:"",live:false}}
function smartWake(d){const p=P();if(!p.smartAlarm)return null;const a=firstAppt(d);if(!a)return null;const cm=a.ho?0:commuteFor(d,a.t).min;
  let w=a.t-(+p.buffer||10)-cm-(+p.getReady||45);w=Math.max(toMin("04:00"),Math.min(toMin("11:00"),w));return w}
function alarmInfo(d){const p=P();const a=firstAppt(d);const sw=smartWake(d);if(sw==null)return null;const c=a.ho?{min:0,note:""}:commuteFor(d,a.t);
  return{at:sw,arrive:a.t,what:a.what,parts:`Ankunft ${fmt(a.t)} (${a.what}) − ${+p.buffer||10} min Puffer − ${c.min} min ${a.ho?"":MODES[p.commuteMode||"oev"]}${c.note?" ("+c.note+")":""} − ${+p.getReady||45} min Fertigmachen`,live:c.live,note:c.note}}
async function refreshLive(){
  if(!window.KompassNative||!window.KompassNative.commute)return;const p=P();if(!p.home)return;
  for(const off of [0,1]){const d=addDays(today(),off);const a=firstAppt(d);if(!a||a.ho)continue;const dest=dayInfo(d).type==="schule"?p.schoolPlace:p.workPlace;if(!dest)continue;
    const arr=new Date(d);arr.setMinutes(a.t-(+p.buffer||10));if(arr.getTime()<Date.now())continue;
    if(off===1&&arr.getTime()-Date.now()>14*3600000&&(p.commuteMode||"oev")==="auto")continue; // Stau erst kurz vorher sinnvoll
    try{const r=await window.KompassNative.commute({mode:p.commuteMode||"oev",from:p.home,to:dest,arriveBy:arr.getTime(),normal:+p.commuteMin||0});
      if(r&&r.min!=null){const prev=LIVE[iso(d)];LIVE[iso(d)]=r;if(!prev||prev.min!==r.min){nativeSchedule();if(tab==="heute"&&!sheetOpen)render()}}}catch(e){}}
}

