/* ============ Helpers ============ */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const toMin=t=>{if(!t)return null;const[h,m]=String(t).split(":").map(Number);return h*60+(m||0)};
const fmt=m=>{m=((Math.round(m)%1440)+1440)%1440;return pad(Math.floor(m/60))+":"+pad(m%60)};
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parseISO=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const r5=n=>Math.max(0,Math.round(n/5)*5);
const uid=()=>Math.random().toString(36).slice(2,10);
const median=a=>{const b=a.filter(x=>x!=null&&!isNaN(x)).sort((x,y)=>x-y);if(!b.length)return null;const m=Math.floor(b.length/2);return b.length%2?b[m]:(b[m-1]+b[m])/2};
const WD=["So","Mo","Di","Mi","Do","Fr","Sa"];
const WDL=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
const MON=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const dlong=d=>WDL[d.getDay()]+", "+d.getDate()+". "+MON[d.getMonth()];
const daysBetween=(a,b)=>Math.round((parseISO(iso(b))-parseISO(iso(a)))/864e5);
const ICON={
  swim:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--swim)" stroke-width="1.8" stroke-linecap="round"><path d="M2 17c2 0 2-1.5 4-1.5S8 17 10 17s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M2 21c2 0 2-1.5 4-1.5S8 21 10 21s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/><circle cx="16" cy="6" r="2"/><path d="M5 13l5-5 3 3 3-2"/></svg>',
  bike:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--bike)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17l4-8h6l3 8M9.5 9 12 17h-1M14 5h2.5l-1 4"/></svg>',
  run:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--run)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="4.5" r="1.8"/><path d="M6 21l3.5-6 3 2.5V22M9.5 15l1-5 4 2 3 1M10.5 10L7 11.5 5.5 14"/></svg>',
  rest:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--rest)" stroke-width="1.8" stroke-linecap="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  race:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
  strength:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--bike)" stroke-width="1.8" stroke-linecap="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
  mobility:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="1.8"/><path d="M4 9.5l8 1.5 8-1.5M12 11v4l-4 6M12 15l4 6"/></svg>',
  balance:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--swim)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="1.8"/><path d="M5 10h14M12 8v8l-1 5M12 14l4 2"/></svg>',
  endurance:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--run)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  team:'<svg viewBox="0 0 24 24" fill="none" stroke="var(--bike)" stroke-width="1.8" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 4.5h-5L8 10z"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  x:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>'
};
const SPORT={swim:"Schwimmen",bike:"Rad",run:"Laufen",race:"Wettkampf",rest:"Ruhetag",strength:"Kraft",mobility:"Mobility",balance:"Balance",endurance:"Ausdauer",team:"Teamsport"};

