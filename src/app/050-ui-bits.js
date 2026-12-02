/* ============ UI bits ============ */
/* Kleine Erfolgsmomente: Konfetti in den Markenfarben */
function celebrate(){try{if(window.ChangeSound)ChangeSound.win()}catch(e){}try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;const c=$("#confetti");if(!c)return;const x=c.getContext("2d");const W=c.width=innerWidth*devicePixelRatio,H=c.height=innerHeight*devicePixelRatio;
  const cols=["#FF8A3D","#FF4D9D","#7357FF","#FFB627","#2EA6FF","#16C79A"];const P=[...Array(90)].map(()=>({x:W/2,y:H*.62,vx:(Math.random()-.5)*W*.022,vy:-(Math.random()*.028+.012)*H,r:(Math.random()*5+3)*devicePixelRatio,c:cols[Math.random()*cols.length|0],a:Math.random()*6,s:Math.random()>.5}));
  let t=0;(function f(){t++;x.clearRect(0,0,W,H);P.forEach(p=>{p.vy+=H*.0009;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.a+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.globalAlpha=Math.max(0,1-t/85);x.fillStyle=p.c;if(p.s)x.fillRect(-p.r,-p.r/2,p.r*2,p.r);else{x.beginPath();x.arc(0,0,p.r*.7,0,7);x.fill()}x.restore()});if(t<85)requestAnimationFrame(f);else x.clearRect(0,0,W,H)})();
  if(navigator.vibrate)navigator.vibrate(12)}catch(e){}}
const AFFIRM=["Kleine Schritte zählen. Jeder einzelne.","Du musst nicht perfekt sein, nur dranbleiben.","Heute ist ein guter Tag für einen Anfang.","Dein Körper kann mehr, als du denkst.","Fortschritt schlägt Perfektion.","Eins nach dem anderen. Du schaffst das.","Pausen sind Teil des Plans.","Sei heute ein bisschen stolz auf dich.","Energie folgt Bewegung.","Du bist auf einem guten Weg.","Ein Glas Wasser, ein tiefer Atemzug, los geht's.","Gute Gewohnheiten sind Geschenke an dein zukünftiges Ich.","Mutig ist, wer trotzdem anfängt.","Du gibst dein Bestes, und das reicht."];
function affirmation(){const d=today();const doy=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);return AFFIRM[doy%AFFIRM.length]}
function numIn(v){return parseFloat(String(v==null?"":v).replace(/\s/g,"").replace(",","."))}
function toast(t){const el=$("#toast");el.textContent=t;el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>el.hidden=true,2400)}
function ring(score){if(score==null)return`<svg class="ring" viewBox="0 0 96 96" role="img" aria-label="Noch keine Tagesform"><circle cx="48" cy="48" r="40" fill="none" stroke="var(--line)" stroke-width="8"/><text x="48" y="54" text-anchor="middle" font-size="22">–</text></svg>`;const r=40,c=2*Math.PI*r;const col=score>=70?"var(--ok)":score>=45?"var(--warn)":"var(--bad)";
  return`<svg class="ring" viewBox="0 0 96 96" role="img" aria-label="Tagesform ${score} von 100"><circle cx="48" cy="48" r="${r}" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="48" cy="48" r="${r}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c*score/100} ${c}" transform="rotate(-90 48 48)"/><text x="48" y="53" text-anchor="middle" font-size="22" font-weight="500">${score}</text></svg>`}
function spark(vals,{color="var(--accent)",h=70,fmtv=v=>v,band=null}={}){
  const W=300,pd=6;const pts=vals.map((v,i)=>[i,v]).filter(x=>x[1]!=null);
  if(pts.length<2)return`<p class="small muted">Noch zu wenig Daten – trag ein paar Tage ein.</p>`;
  let mn=Math.min(...pts.map(p=>p[1])),mx=Math.max(...pts.map(p=>p[1]));if(band){mn=Math.min(mn,band[0]);mx=Math.max(mx,band[1])}
  const span=mx-mn||1;mn-=span*.12;mx+=span*.12;
  const X=i=>pd+i*(W-2*pd)/(vals.length-1),Y=v=>pd+(h-2*pd)*(1-(v-mn)/(mx-mn));
  const line=pts.map((p,k)=>(k?"L":"M")+X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join(" ");
  const area=line+` L${X(pts[pts.length-1][0]).toFixed(1)} ${h-pd} L${X(pts[0][0]).toFixed(1)} ${h-pd} Z`;
  const last=pts[pts.length-1];const gid="g"+uid();
  const bandR=band?`<rect x="${pd}" y="${Y(band[1])}" width="${W-2*pd}" height="${Math.max(1,Y(band[0])-Y(band[1]))}" fill="${color}" opacity=".08"/>`:"";
  return`<div class="chart"><svg viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" style="height:${h}px" role="img"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".22"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${bandR}<line x1="${pd}" x2="${W-pd}" y1="${h/2}" y2="${h/2}" stroke="var(--line)" stroke-dasharray="3 4"/><path d="${area}" fill="url(#${gid})"/><path d="${line}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><circle cx="${X(last[0])}" cy="${Y(last[1])}" r="3.5" fill="${color}"/></svg></div>`;
}
function alertHTML(a){return`<div class="alert ${a.lvl}"><div><h3>${esc(a.t)}</h3><p class="small muted">${esc(a.b)}</p></div></div>`}
function sessIcon(s){return ICON[s.sport]||ICON.rest}
function mapsSearch(q,near){return"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q+(near?" "+near:""))}
function transitLink(dest){const p=P();if(p.transitUrl)return p.transitUrl;
  if(p.home&&dest)return"https://www.google.com/maps/dir/?api=1&travelmode=transit&origin="+encodeURIComponent(p.home)+"&destination="+encodeURIComponent(dest);
  return"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent((p.commuteLine||"ÖV")+" Störung "+(p.city||""))}
function demoBanner(){return S.demo?`<div class="demo"><span><b>Beispieldaten.</b> So sieht die App mit Daten aus. Trag dein Profil ein, dann rechnet alles mit deinen Werten.</span><button class="btn sm primary" data-act="start-own">Eigenes Profil anlegen</button></div>`:""}

