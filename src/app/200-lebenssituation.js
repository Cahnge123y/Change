/* ============ Lebenssituation ============ */
const SITU={schule:"Schüler/in",lehre:"Lehre (Betrieb + Berufsschule)",studium:"Studium",buero:"Berufstätig – Büro / Bildschirm",koerperlich:"Berufstätig – körperliche Arbeit",schicht:"Schichtarbeit",selbststaendig:"Selbstständig / Homeoffice"};
const SCHED={schule:[[1,5,"schule","08:00","15:30"]],lehre:[[1,3,"arbeit","07:30","17:00"],[4,5,"schule","08:00","16:00"]],studium:[[1,5,"schule","09:00","16:00"]],buero:[[1,5,"arbeit","08:00","17:00"]],koerperlich:[[1,5,"arbeit","07:00","16:00"]],selbststaendig:[[1,5,"homeoffice","09:00","17:00"]]};
function situ(){return P().situation||"lehre"}
function isWorker(){return["lehre","buero","koerperlich","schicht","selbststaendig"].includes(situ())}
function isAdultWorker(){return["buero","koerperlich","schicht","selbststaendig"].includes(situ())}
function deskJob(){return["buero","selbststaendig"].includes(situ())}
function schoolLabel(){const s=situ();return s==="studium"?"Studium":isAdultWorker()?"Arbeit":"Schule"}
function workLike(t){return t&&(t.area==="arbeit"||(!t.area&&isAdultWorker()))}

