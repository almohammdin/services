/* Pure data rules: no DOM, network or credentials. */
const MAFTDomain=(()=>{
const company = Object.freeze({
  name: 'MA FRANCE TRANS',
  activity: Object.freeze({
    fr: 'Transport routier international frigorifique',
    ar: 'النقل البري الدولي المبرد',
    en: 'International refrigerated road transport',
    es: 'Transporte frigorífico internacional por carretera'
  }),
  address: 'Rue Rachid Reda n°14, Résidence El Hannach, 14000 Kenitra, MAROC',
  phone: '+212 6 61 62 77 48',
  email: 'mafrance212@gmail.com'
});
const kinds=['tasks','leads','returns','finance','quotes','activities','payments'];
const statuses={tasks:['todo','active','done','blocked'],leads:['new','contacted','qualified','quote','won','lost','optout'],returns:['searching','negotiating','reserved','returned_loaded','returned_empty','cancelled'],finance:['pending','paid'],quotes:['draft','approved','sent','accepted','rejected'],activities:['no_answer','positive','negative','optout'],payments:['recorded']};
const idOK=s=>typeof s==='string'&&/^[a-zA-Z0-9-]{1,100}$/.test(s);
const num=v=>v===''||v==null?null:Number(v);
function dateOK(s){if(!s)return true;if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s}
function validate(d){if(!d||d.version!==2||!d.settings||Array.isArray(d.settings)||!Object.values(d.settings).every(v=>typeof v==='string'))return false;for(const k of kinds){const rows=d[k]||[];if(!Array.isArray(rows)||rows.length>20000)return false;const ids=new Set;for(const r of rows){if(!r||!idOK(r.id)||ids.has(r.id)||!Object.values(r).every(v=>typeof v==='string'||typeof v==='number'&&Number.isFinite(v)))return false;ids.add(r.id);if(!statuses[k].includes(r.status))return false;if(r.owner&&!['hassan','faiza','saadia'].includes(r.owner))return false;for(const f of ['date','due','follow','available','completedDate','sentDate','firstContact','lastContact','wonDate'])if(!dateOK(r[f]))return false;for(const f of ['amount','value','emptyKm','totalKm','weight','volume'])if(r[f]!==undefined&&r[f]!==''&&(!Number.isFinite(num(r[f]))||num(r[f])<0))return false;if(r.currency&&!['EUR','MAD'].includes(r.currency))return false;if(k==='finance'&&!['invoice','expense'].includes(r.kind))return false;if(k==='returns'&&r.emptyKm!==''&&r.totalKm!==''&&num(r.emptyKm)>num(r.totalKm))return false;if(['payments','finance','quotes'].includes(k)&&!(num(r.amount)>=0))return false;if(r.deletedAt&&!dateOK(r.deletedAt.slice(0,10)))return false;}}
return ['audit'].every(k=>!d[k]||Array.isArray(d[k])&&d[k].length<=5000&&d[k].every(r=>r&&Object.values(r).every(v=>typeof v==='string')))}
const active=(d,k)=>(d[k]||[]).filter(r=>!r.deletedAt);
function paid(d,id){return active(d,'payments').filter(x=>x.financeId===id).reduce((n,x)=>n+Number(x.amount||0),0)}
function balance(d,r){return Math.max(0,Number(r.amount||0)-paid(d,r.id))}
function financials(d,tripId,currency){const rows=active(d,'finance').filter(x=>x.tripId===tripId&&x.currency===currency);const revenue=rows.filter(x=>x.kind==='invoice').reduce((n,x)=>n+Number(x.amount||0),0);const cost=rows.filter(x=>x.kind==='expense').reduce((n,x)=>n+Number(x.amount||0),0);return {revenue,cost,margin:revenue-cost,hasRecords:rows.length>0}}
function periodDates(now,days){const end=new Date(now+'T12:00:00Z'),start=new Date(end);start.setUTCDate(start.getUTCDate()-days+1);const prevEnd=new Date(start);prevEnd.setUTCDate(prevEnd.getUTCDate()-1);const prevStart=new Date(prevEnd);prevStart.setUTCDate(prevStart.getUTCDate()-days+1);return {start:start.toISOString().slice(0,10),end:now,prevStart:prevStart.toISOString().slice(0,10),prevEnd:prevEnd.toISOString().slice(0,10)}}
const within=(date,start,end)=>!!date&&date>=start&&date<=end;
function periodStats(d,start,end,currency){const acts=active(d,'activities').filter(x=>within(x.date,start,end));const trips=active(d,'returns').filter(x=>['returned_loaded','returned_empty'].includes(x.status)&&within(x.completedDate,start,end));const fin=active(d,'finance');const dated=fin.filter(x=>x.currency===currency&&within(x.date,start,end));const payments=active(d,'payments').filter(x=>within(x.date,start,end));const sumKind=(rows,kind)=>rows.filter(x=>x.kind===kind).reduce((n,x)=>n+Number(x.amount||0),0);const cash=kind=>payments.filter(p=>fin.some(x=>x.id===p.financeId&&x.kind===kind&&x.currency===currency)).reduce((n,p)=>n+Number(p.amount||0),0);return {contacted:new Set(acts.map(x=>x.leadId)).size,positive:acts.filter(x=>x.status==='positive').length,negative:acts.filter(x=>x.status==='negative').length,quotes:active(d,'quotes').filter(x=>within(x.sentDate,start,end)&&['sent','accepted','rejected'].includes(x.status)).length,won:active(d,'leads').filter(x=>x.status==='won'&&within(x.wonDate,start,end)).length,loaded:trips.filter(x=>x.status==='returned_loaded').length,empty:trips.filter(x=>x.status==='returned_empty').length,revenue:sumKind(dated,'invoice'),cost:sumKind(dated,'expense'),collected:cash('invoice'),paid:cash('expense')}}
return {company,kinds,statuses,idOK,dateOK,num,validate,active,paid,balance,financials,periodDates,periodStats,within};
})();
if(typeof module!=='undefined')module.exports=MAFTDomain;
