/* ============ Schnell-Eingabe auch auf Englisch, Französisch, Italienisch ============ */
/* Trick: Datum, Uhrzeit und Art werden aus einer „ins Deutsche normalisierten“ Fassung gelesen (der bewährte Parser),
   der Titel aber aus dem Originaltext – so bleibt „Presentation biology“ auf Englisch gespeichert. */
const MONTH_WORDS=[["january|janvier|gennaio","Januar"],["february|février|fevrier|febbraio","Februar"],["march|mars|marzo","März"],["april|avril|aprile","April"],["may|mai|maggio","Mai"],["june|juin|giugno","Juni"],["july|juillet|luglio","Juli"],["august|août|aout|agosto","August"],["september|septembre|settembre","September"],["october|octobre|ottobre","Oktober"],["november|novembre","November"],["december|décembre|decembre|dicembre","Dezember"]];
/* Monate nur zusammen mit einer Tageszahl („3 March“, „March 3“), damit „Mars bars“ kein Datum wird */
const MONTH_QN=[].concat(...MONTH_WORDS.map(([w,de])=>[[new RegExp("\\b(\\d{1,2})(?:st|nd|rd|th|er)?\\.?\\s+(?:of\\s+)?("+w+")\\b","gi"),"$1. "+de],[new RegExp("\\b("+w+")\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b","gi"),"$2. "+de]]));
const QN=[
 [/\b(the day after tomorrow|après-demain|apres-demain|dopodomani)\b/gi,"übermorgen"],[/\b(tomorrow|demain|domani)\b/gi,"morgen"],[/\b(today|tonight|aujourd['’]hui|ce soir|oggi|stasera)\b/gi,"heute"],[/\b(yesterday|hier|ieri)\b/gi,"gestern"],
 [/\b(next week|la semaine prochaine|semaine prochaine|la prossima settimana|settimana prossima)\b/gi,"nächste Woche"],
 [/\b(sunday|dimanche|domenica)\b/gi,"Sonntag"],[/\b(monday|lundi|lunedì|lunedi)\b/gi,"Montag"],[/\b(tuesday|mardi|martedì|martedi)\b/gi,"Dienstag"],[/\b(wednesday|mercredi|mercoledì|mercoledi)\b/gi,"Mittwoch"],
 [/\b(thursday|jeudi|giovedì|giovedi)\b/gi,"Donnerstag"],[/\b(friday|vendredi|venerdì|venerdi)\b/gi,"Freitag"],[/\b(saturday|samedi|sabato)\b/gi,"Samstag"],
 ...MONTH_QN,
 [/\b(\d{1,2})(?::(\d{2}))?\s*pm\b/gi,(m,h,mi)=>`um ${(+h%12)+12}:${mi||"00"} Uhr`],[/\b(\d{1,2})(?::(\d{2}))?\s*am\b/gi,(m,h,mi)=>`um ${+h%12}:${mi||"00"} Uhr`],
 [/\b(\d{1,2})h(\d{2})?\b/gi,(m,h,mi)=>+h>=6?`um ${h}:${mi||"00"} Uhr`:m],[/\b(at|à|alle|ore)\s+(\d{1,2})(?::(\d{2}))?\b(?!\s*(min|h|kg))/gi,(m,a,h,mi)=>`um ${h}:${mi||"00"} Uhr`],
 [/\b(in)\s+(\d+)\s+(days?|jours?|giorni)\b/gi,"in $2 Tagen"],[/\b(in|dans|fra|tra)\s+(\d+)\s+(weeks?|semaines?|settimane)\b/gi,"in $2 Wochen"],[/\bdans\s+(\d+)\s+jours?\b/gi,"in $1 Tagen"],[/\b(fra|tra)\s+(\d+)\s+giorni\b/gi,"in $2 Tagen"],
 [/\b(exam|test|quiz|examen|épreuve|interro(gation)?|esame|verifica|compito in classe)\b/gi,"Prüfung"],[/\b(presentation|talk|présentation|exposé|presentazione|relazione)\b/gi,"Präsentation"],
 [/\b(job interview|interview|entretien( d['’]embauche)?|colloquio( di lavoro)?)\b/gi,"Vorstellungsgespräch"],[/\b(race|competition|match|compétition|gara)\b/gi,"Wettkampf"],
 [/\b(party|birthday|fête|anniversaire|soirée|festa|compleanno)\b/gi,"Geburtstag"],[/\b(appointment|doctor|dentist|meeting|rendez-vous|rdv|médecin|dentiste|réunion|appuntamento|medico|dentista|riunione)\b/gi,"Termin"],
 [/\b(homework|assignment|deadline|devoirs?|a rendre|compiti|consegna|scadenza)\b/gi,"Hausaufgabe"],[/\b(remind me( to)?|don['’]t forget|rappelle-moi( de)?|ricordami( di)?)\b/gi,"erinnere mich"],
 [/\b(for breakfast|au petit[- ]déjeuner|a colazione)\b/gi,"zum Frühstück"],[/\b(for lunch|à midi|au déjeuner|a pranzo)\b/gi,"zum Mittag"],[/\b(for dinner|au dîner|ce soir au souper|a cena)\b/gi,"zum Abendessen"],
 [/(\s)(and|et|e)(?=\s)/gi,"$1und"],[/\b(ate|eaten|j['’]ai mange|mange|ho mangiato|mangiato)\b/gi,"gegessen"],[/\b(buy|acheter|comprare)\b/gi,"kaufen"],
 [/\b(slept|sleep|dormi|j['’]ai dormi|ho dormito|dormito)\b/gi,"geschlafen"],[/\b(\d[\d'’.,]*)\s*(steps|pas|passi)\b/gi,"$1 Schritte"],[/\b(hours?|heures?|ore)\b/gi,"Stunden"],[/\b(minutes?|minuti)\b/gi,"Minuten"],
 [/\b(kayak(ing|ed)?|canoe)\b/gi,"Kajak gefahren"],[/\b(cycl(ed|ing)|bike ride|biked|vélo|bici(cletta)?)\b/gi,"Velo gefahren"],[/\b(ran|running|jogged|jogging|couru|corsa|corso)\b/gi,"Joggen gelaufen"],
 [/\b(swam|swimming|nagé|natation|nuotato|nuoto)\b/gi,"Schwimmen geschwommen"],[/\b(hiked|hiking|randonnée|escursione)\b/gi,"Wandern gewandert"],[/\b(played football|football|soccer|calcio)\b/gi,"Fussball gespielt"],
 [/\b(gym|workout|muscu(lation)?|palestra)\b/gi,"Krafttraining trainiert"],[/\b(yoga)\b/gi,"Yoga gemacht"],[/\b(walk(ed)?|promenade|passeggiata)\b/gi,"Spazieren gespaziert"]];
const qStrip=x=>String(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const QN2=QN.map(([r,v])=>[new RegExp(qStrip(r.source),r.flags),v]);
function qiToDE(t){let s=" "+qStrip(t)+" ";for(const [r,v] of QN2)s=s.replace(r,v);return s.replace(/\s{2,}/g," ").trim()}
window.ChangeToDE=qiToDE;
const QI_STOP={en:"the a an at on in for to my i have has there's is of with until by next this due",fr:"le la les l' un une des du de d' à a au aux pour mon ma mes j'ai ai il y est avec jusqu'à jusqu'au prochain ce cette",it:"il lo la l' i gli le un una uno di del della dello a al alla allo per mio mia ho c'è è con fino entro prossimo questo questa"};
const QI_DATEW=new Set([].concat(...['en','fr','it'].map(l=>DAYS[l].concat(MONTHS[l]))).map(w=>qStrip(w).toLowerCase()).concat(['tomorrow','today','tonight','yesterday','demain',"aujourd'hui",'hier','apres-demain','domani','oggi','ieri','dopodomani','stasera','soir','week','semaine','settimana','next','prochaine','prossima','until',"jusqu'a",'entro','fino']));
const QI_STOPSET={};Object.keys(QI_STOP).forEach(k=>QI_STOPSET[k]=new Set(QI_STOP[k].split(" ").map(w=>w.replace(/’/g,"'"))));
function qiTitleForeign(orig){let s=" "+orig+" ";for(const [r] of QN.slice(0,12))s=s.replace(r," ");
  s=s.replace(/\b\d{1,2}(?::\d{2})?\s*(am|pm|h\d{0,2})\b/gi," ").replace(/\b(at|à|alle|ore)\s+\d{1,2}(?::\d{2})?\b/gi," ").replace(/\b\d{1,2}[.\/]\d{1,2}[.\/]?(\d{2,4})?\b/g," ").replace(/\b\d{1,2}:\d{2}\b/g," ")
   .replace(/\b(remind me( to)?|don['’]t forget|rappelle-moi( de)?|ricordami( di)?|due|à rendre)\b/gi," ");
  const st=QI_STOPSET[LANG];const MW=new Set([].concat(...["en","fr","it"].map(l=>MONTHS[l])).map(w=>qStrip(w).toLowerCase()));const hasM=s.split(/\s+/).some(w=>MW.has(qStrip(w.toLowerCase().replace(/[.,]$/,""))));
  s=s.split(/\s+/).filter(w=>{const x=w.toLowerCase().replace(/’/g,"'").replace(/[.,;:!?]+$/,"");if(hasM&&/^\d{1,2}(st|nd|rd|th|er)?\.?$/.test(x))return false;return x&&!QI_DATEW.has(qStrip(x))&&!/^[.,;:!?–-]+$/.test(w)&&!(st&&st.has(x))&&!(st&&/^(l'|d'|j'|c')$/.test(x))}).map(w=>w.replace(/^(l'|d'|j'|L'|D'|J')(?=\w)/,"")).join(" ");s=s.replace(/[!?.,;:–-]+\s*$/,"").trim();return s?s.charAt(0).toUpperCase()+s.slice(1):""}
function shopNames(seg){let x=" "+seg+" ";x=x.replace(/(^|\s)(buy|get|acheter|comprare|prendre|kaufen|einkaufen)(?=\s)/gi," ").replace(/[.!?]+\s*$/,"");
  return x.split(/,|\s+(?:and|et|e|und|&)\s+/i).map(n=>n.trim().replace(/^(some|des|du|de la|de l['’]|de|of|il|lo|la|i|gli|le|del|della|dello|dei|degli|delle|un|une|uno|una)\s+/i,"").trim()).filter(Boolean).map(n=>n.charAt(0).toUpperCase()+n.slice(1))}
{const _pl=parseLocal;parseLocal=function(text){if(LANG==="de")return _pl(text);
  /* jeder Satz einzeln – so bekommt jeder Eintrag seinen eigenen Titel */
  const segs=String(text||"").replace(/([^\d\s][.!?])\s+/g,"$1\n").split(/\n+|;\s*/).map(x=>x.trim()).filter(Boolean);const out=[];
  segs.forEach(seg=>{const items=_pl(qiToDE(seg));const shops=items.filter(a=>a.t==="shop").length?shopNames(seg):[];let si=0;items.forEach(a=>{
    if(a.t==="event"||a.t==="task"){if(items.filter(x=>x.t==="event"||x.t==="task").length===1){const t=qiTitleForeign(seg);if(t)a.title=t}}
    else if(a.t==="meal"){const n=seg.replace(/(^|\s)(I |j['’]ai |ho )?(ate|had|eaten|mangé|mangiato|for (breakfast|lunch|dinner)|au (petit[- ]déjeuner|déjeuner|dîner)|à midi|a (colazione|pranzo|cena))(?=[\s,.!?]|$)/gi," ").replace(/(^|\s)(des|de la|du|de l['’])(?=\s)/gi," ").replace(/\s{2,}/g," ").trim();if(n)a.name=n.charAt(0).toUpperCase()+n.slice(1)}
    else if(a.t==="act"){const d=actDef(a.key);if(d)a.name=T(d[0]).split(" / ")[0]}
    else if(a.t==="shop"){if(shops[si])a.n=shops[si];si++}
    out.push(a)})});return out};window.ChangeParse=parseLocal}
