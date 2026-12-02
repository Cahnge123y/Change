/* ============ Render ============ */
let lastTab=null;
function render(){adaptMemo={};dsCache={};{const v=$("#view");const k=tab+(sub[tab]||"");if(v&&k!==lastTab){lastTab=k;v.classList.remove("enter");void v.offsetWidth;v.classList.add("enter");clearTimeout(v._t);v._t=setTimeout(()=>v.classList.remove("enter"),800)}}setTimeout(renderWx,0);if(S&&S.customEx)Object.assign(EX,S.customEx);
  document.querySelectorAll(".tab").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===tab?"true":"false"));
  const v=isWidget()?vWidget():({heute:vHeute,training:vTraining,essen:vEssen,ziele:vZiele,ich:vIch,kalender:vKalender}[tab]||vHeute)();
  $("#view").innerHTML=v;
  const csv=$("#csv");if(csv)csv.addEventListener("change",importCSV);
  const pi=$("#photo-in");if(pi)pi.addEventListener("change",onPhoto);
  const si=$("#scan-in");if(si)si.addEventListener("change",onScan);document.querySelectorAll(".scan-ex").forEach(x=>x.addEventListener("change",onScan));
  const li=$("#look-in");if(li)li.addEventListener("change",onLookPhoto);
  const lo=$("#look-occ");if(lo)lo.addEventListener("change",()=>{lk().occasion=lo.value;save()});
  document.querySelector(".tabs").hidden=isWidget();document.querySelector(".fab").hidden=isWidget();
  if(sheetOpen==="profile"){$("#sheet-body").innerHTML=vProfile();modeVis()}
  if(sheetOpen==="quiz"||sheetOpen==="pres")rerenderSheet();
  if(sheetOpen==="recipe"){const b=$("#sheet-body");const st=b.scrollTop;b.innerHTML=vRecipe();b.scrollTop=st}
}
let sheetOpen=null;

