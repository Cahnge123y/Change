/* Kompass – Brücke für die Handy-App (iOS/Android via Capacitor) und die Web-App (PWA).
   Ersetzt die claude.ai-Laufzeit: Speicher auf dem Gerät, KI über deinen eigenen Server, Erinnerungen. */
(function(){
  if(window.claude&&window.claude.use)return; // läuft auf claude.ai → nichts tun
  const CFG=window.KOMPASS_CONFIG||{};
  const Cap=window.Capacitor&&window.Capacitor.Plugins||{};
  const Prefs=Cap.Preferences;
  const store={
    async get(k){if(Prefs){const r=await Prefs.get({key:k});return r&&r.value}try{return localStorage.getItem(k)}catch(e){return null}},
    async set(k,v){if(Prefs)return Prefs.set({key:k,value:v});try{localStorage.setItem(k,v)}catch(e){}}
  };
  const db={doc(path){const key="kompass:"+path;return{
    async get(){const v=await store.get(key);let o=null;try{o=v?JSON.parse(v):null}catch(e){}return{id:path.split("/").pop(),exists:!!o,data:()=>o,metadata:{fromCache:false,hasPendingWrites:false}}},
    async set(o){await store.set(key,JSON.stringify(o))},
    async update(o){const v=await store.get(key);const cur=v?JSON.parse(v):{};await store.set(key,JSON.stringify(Object.assign(cur,o)))}}}};
  const user={async id(){return"local"},async me(){return{id:"local",name:""}},isOwner:()=>true,canEdit:()=>true,can:()=>true,async profiles(){return{}}};
  async function toB64(blob){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const s=String(r.result);res({media_type:(s.match(/^data:([^;]+)/)||[])[1]||"image/jpeg",data:s.split(",")[1]})};r.onerror=rej;r.readAsDataURL(blob)})}
  function devId(){try{let d=localStorage.getItem("change-device");if(!d){d=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));localStorage.setItem("change-device",d)}return d}catch(e){return"anon"}}
  function lic(){try{return(JSON.parse(localStorage.getItem("change-ent")||"{}").token)||""}catch(e){return""}}
  let rcId="";
  function hdr(){const h={"content-type":"application/json","x-kompass-token":CFG.aiToken||"","x-change-device":devId(),"x-change-license":lic()};if(rcId)h["x-change-rc"]=rcId;return h}
  async function call(input,opts,json){
    const messages=typeof input==="string"?[{role:"user",content:input}]:input;
    const images=opts&&opts.images?await Promise.all(opts.images.map(toB64)):[];
    let res;try{res=await fetch(CFG.aiUrl,{method:"POST",headers:hdr(),body:JSON.stringify({messages,images,json:!!json,tier:opts&&opts.modelTier}),signal:opts&&opts.signal})}
    catch(e){throw{code:"unavailable",message:"Keine Verbindung zum KI-Server."}}
    if(res.status===429){let j={};try{j=await res.json()}catch(e){}if(j.error==="daily_limit")throw{code:"rate_limited",text:j.plus?"Für heute ist das Coach-Limit erreicht. Morgen geht es weiter.":"Für heute sind deine Gratis-Coach-Nachrichten aufgebraucht. Mit Change Plus chattest du ohne Tageslimit – oder morgen weiter.",message:"Tageslimit"};throw{code:"rate_limited",message:"Zu viele Anfragen."}}
    if(res.status===401)throw{code:"not_granted",message:"KI-Server lehnt den Zugang ab (Token prüfen)."};
    if(!res.ok)throw{code:"unavailable",message:"KI-Server Fehler "+res.status};
    const out=await res.json();const text=String(out.text||"");
    if(opts&&opts.onText)try{opts.onText({text,delta:text})}catch(e){}
    return text;
  }
  function sample(input,opts){return call(input,opts,false).then(text=>({text,truncated:false}))}
  sample.json=async function(input,opts){const t=await call(input,opts,true);const m=t.match(/[\[{][\s\S]*[\]}]/);try{return JSON.parse(m?m[0]:t)}catch(e){throw{code:"invalid_json",message:"Antwort war kein JSON",text:t}}};
  sample.limits=async function(){return{maxPromptBytes:262144,images:{maxCount:4,maxInputBytes:15e6,mediaTypes:["image/jpeg","image/png","image/webp"]}}};
  window.claude={use:async function(name){
    if(name==="db")return db;if(name==="user")return user;
    if(name==="sample")return CFG.aiUrl?sample:null;
    return null}};

  /* Erinnerungen + smarter Wecker (nur in der installierten App) */
  const LN=Cap.LocalNotifications;const BR=Cap.BackgroundRunner;let asked=false;
  async function ensurePerm(){if(asked||!LN)return;asked=true;try{const p=await LN.checkPermissions();if(p.display!=="granted")await LN.requestPermissions()}catch(e){}}
  async function schedule(list,alarmCfg){
    if(!LN)return;try{await ensurePerm();
      const pend=await LN.getPending();if(pend&&pend.notifications&&pend.notifications.length)await LN.cancel({notifications:pend.notifications.map(n=>({id:n.id}))});
      const all=list.map((x,i)=>({id:1000+i,title:x.title,body:x.body||"",extra:x.extra||null,schedule:{at:new Date(x.at),allowWhileIdle:true}}));
      const al=(alarmCfg&&alarmCfg.alarms)||[];
      al.forEach((a,i)=>all.push({id:900+i,title:"Wecker – Zeit zum Aufstehen",body:a.body||"",schedule:{at:new Date(a.at),allowWhileIdle:true}}));
      if(all.length)await LN.schedule({notifications:all});
      if(BR&&al.length){await BR.dispatchEvent({label:"ch.kompass.lifecoach.alarm",event:"setAlarm",details:Object.assign({},alarmCfg,{aiUrl:CFG.aiUrl||"",aiToken:CFG.aiToken||""})}).catch(()=>{})}
    }catch(e){console.warn("Erinnerungen:",e)}}

  /* Tippen auf eine Mitteilung → passende Stelle in der App (Essen eintragen, Training …) */
  if(LN){try{LN.addListener("localNotificationActionPerformed",e=>{const g=e&&e.notification&&e.notification.extra;if(!g)return;const go=()=>window.ChangeNotif?window.ChangeNotif.go(g):setTimeout(go,500);go()})}catch(e){}}
  async function notifyTest(x){if(!LN)return;try{await ensurePerm();await LN.schedule({notifications:[{id:999,title:x.title,body:x.body||"",extra:x.go||null,schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true}}]})}catch(e){}}

  /* Wetter: Open-Meteo (gratis, ohne Schlüssel) */
  const geoCache={};
  async function geocode(place){if(geoCache[place])return geoCache[place];
    const q=String(place).split(",").pop().trim()||place;
    const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=de&name="+encodeURIComponent(q));const j=await r.json();
    const g=j&&j.results&&j.results[0];if(!g)return null;return geoCache[place]={lat:g.latitude,lon:g.longitude,name:g.name}}
  async function weather(place){const g=await geocode(place);if(!g)return null;
    const u="https://api.open-meteo.com/v1/forecast?latitude="+g.lat+"&longitude="+g.lon+"&current=temperature_2m,weather_code&hourly=temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=3";
    const r=await fetch(u);if(!r.ok)return null;const j=await r.json();j.place=g.name;return j}

  /* Arbeitsweg live: ÖV (Schweiz, transport.opendata.ch) oder Auto (über deinen KI-Server mit TomTom-Verkehrsdaten) */
  async function commute(o){
    const arr=new Date(o.arriveBy);
    if(o.mode==="oev"){
      const d=arr.toISOString().slice(0,10);const t=String(arr.getHours()).padStart(2,"0")+":"+String(arr.getMinutes()).padStart(2,"0");
      const r=await fetch("https://transport.opendata.ch/v1/connections?limit=4&isArrivalTime=1&from="+encodeURIComponent(o.from)+"&to="+encodeURIComponent(o.to)+"&date="+d+"&time="+t);
      if(!r.ok)return null;const j=await r.json();const cs=(j.connections||[]).map(c=>{const dep=new Date((c.from.prognosis&&c.from.prognosis.departure)||c.from.departure);const an=new Date((c.to.prognosis&&c.to.prognosis.arrival)||c.to.arrival);const delay=(c.from.delay||0);return{dep,an,delay,line:((c.products||[])[0]||"")}}).filter(c=>c.an<=arr);
      if(!cs.length)return null;const c=cs.sort((a,b)=>b.dep-a.dep)[0];
      const min=Math.round((arr-c.dep)/60000)+5;
      return{min,note:(c.line?c.line+" ab ":"Abfahrt ")+c.dep.toTimeString().slice(0,5)+(c.delay>0?" (+"+c.delay+" min Verspätung)":"")+" · live",live:true}}
    if(o.mode==="auto"&&CFG.aiUrl){
      const r=await fetch(CFG.aiUrl,{method:"POST",headers:hdr(),body:JSON.stringify({route:{from:o.from,to:o.to}})});
      if(!r.ok)return null;const j=await r.json();if(j.min==null)return null;
      return{min:j.min+5,note:j.delay>2?"+"+j.delay+" min Stau · live":"Verkehr normal · live",live:true}}
    return null}

  /* Käufe: App Store / Google Play über RevenueCat (Plugin @revenuecat/purchases-capacitor), Codes über den KI-Server */
  const SH=CFG.shop||{};const RC=Cap.Purchases;const plat=window.Capacitor&&window.Capacitor.getPlatform?window.Capacitor.getPlatform():"web";
  let rcReady=null;
  function rcInit(){if(rcReady)return rcReady;const key=plat==="ios"?SH.revenuecatAppleKey:SH.revenuecatGoogleKey;
    rcReady=(RC&&key&&SH.enabled)?RC.configure({apiKey:key}).then(async()=>{try{const r=await RC.getAppUserID();rcId=(r&&r.appUserID)||""}catch(e){}return true}).catch(()=>false):Promise.resolve(false);return rcReady}
  /* Standard-Pakete von RevenueCat: Jahresabo = $rc_annual, Monatsabo = $rc_monthly */
  const PKG=Object.assign({plus_yearly:"$rc_annual",plus_monthly:"$rc_monthly",plus:"$rc_annual"},SH.packages||{});
  async function rcPackages(){const off=await RC.getOfferings();const cur=off&&off.current;return[].concat((cur&&cur.availablePackages)||[],...Object.values((off&&off.all)||{}).map(o=>o.availablePackages||[]))}
  const activeEnts=ci=>{const a=ci&&(ci.customerInfo||ci).entitlements&&(ci.customerInfo||ci).entitlements.active||{};return Object.keys(a).filter(k=>["plus","look","cycle","learn","stats"].includes(k))};
  window.KompassStore={
    canRedeem:plat!=="ios", /* Apple erlaubt keine extern gekauften Freischalt-Codes in der iPhone-App */
    async entitlements(){if(!(await rcInit()))return null;return activeEnts(await RC.getCustomerInfo())},
    purchase:(RC&&SH.enabled&&plat!=="web")?async function(k){if(!(await rcInit()))throw{message:"Shop ist noch nicht eingerichtet."};
      const all=await rcPackages();
      const want=PKG[k]||k;const pkg=all.find(p=>p.identifier===want||(p.product&&p.product.identifier===want));
      if(!pkg)throw{message:"Dieses Extra ist im Store noch nicht verfügbar."};
      try{return activeEnts(await RC.purchasePackage({aPackage:pkg}))}catch(e){if(e&&(e.userCancelled||e.code==="1"||/cancel/i.test(e.message||"")))throw{userCancelled:true};throw e}}:undefined,
    /* Echte Preise aus dem Store (in der Währung des Landes), z. B. {plus_yearly:"CHF 49.90"} */
    prices:(RC&&SH.enabled&&plat!=="web")?async function(){if(!(await rcInit()))return{};const all=await rcPackages();const out={};
      Object.entries(PKG).forEach(([k,id])=>{const p=all.find(x=>x.identifier===id||(x.product&&x.product.identifier===id));if(p&&p.product)out[k]=p.product.priceString});return out}:undefined,
    restore:(RC&&SH.enabled&&plat!=="web")?async function(){if(!(await rcInit()))return[];return activeEnts(await RC.restorePurchases())}:undefined,
    redeem:CFG.aiUrl?async function(code){const r=await fetch(CFG.aiUrl.replace(/\/$/,"")+"/redeem",{method:"POST",headers:hdr(),body:JSON.stringify({code})});if(!r.ok)throw{message:"Server"};return r.json()}:undefined
  };
  /* Widget (Homescreen) + Siri-/Assistant-Aktionen über das eigene Plugin ChangeWidget (native/) */
  const WG=Cap.ChangeWidget;
  async function widget(d){if(!WG)return;try{await WG.update({json:JSON.stringify(d)})}catch(e){}}
  function siriGo(x){const go=()=>window.ChangeSiri?window.ChangeSiri.action(x):setTimeout(go,500);go()}
  if(WG){try{WG.addListener("action",siriGo)}catch(e){}
    const pend=()=>WG.pending().then(r=>{if(r&&r.a)siriGo(r)}).catch(()=>{});pend();
    try{if(Cap.App)Cap.App.addListener("resume",pend)}catch(e){}}
  window.KompassNative={schedule:LN?schedule:async()=>{},weather,commute,widget:WG?widget:undefined,notifyTest:LN?notifyTest:undefined};
  /* Externe Links (Maps, Fahrplan) im System-Browser öffnen */
  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('a[target="_blank"]');if(!a)return;
    if(Cap.Browser){e.preventDefault();Cap.Browser.open({url:a.href})}},true);

  /* Offline-Fähigkeit für die Web-App */
  /* Siri-/Assistant-Kurzbefehl: change://voice öffnet den Coach im Gesprächsmodus */
  try{if(Cap.App&&Cap.App.addListener)Cap.App.addListener("appUrlOpen",e=>{const u=String(e&&e.url||"");const a=/voice/.test(u)?"voice":/add/.test(u)?"add":"";if(a){const go=()=>window.ChangeSiri?window.ChangeSiri.action({a}):setTimeout(go,500);go()}})}catch(e){}
  if(!window.Capacitor&&"serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
