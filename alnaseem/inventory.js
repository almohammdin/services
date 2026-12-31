// The balance uses the same approved ledger as Movements. Source sheets and
// waiting areas are work queues, never additional stock to add to that balance.
import {fmt} from './count/units.js?v=3.7.0';
import {totals} from './move/audit.js?v=2';
import {esc as h,isTrial} from './move/model.js?v=4';
import {farmStock,sources,sameFarm} from './farm-plan.js?v=7';
import {summary,showList} from './farm-overview.js?v=10';
export {sameFarm};

export function inventoryTotals(rows,plantId=name=>name){
 const current=rows.filter(r=>!isTrial(r));
 const names=new Set();
 for(const r of current){
  if(!r.confirmed||!(r.qty>0))continue;
  const name=String(plantId(r.item?.name||'')||'').normalize('NFKC').replace(/[ً-ْـ]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
  if(name)names.add(name);
 }
 return {...totals(current),names:names.size};
}

const quantity=(n,unit)=>'<bdi dir="ltr">'+fmt(n)+'</bdi> '+unit;
const amount=(a,b)=>[a!=null&&quantity(a,'شتلة'),b!=null&&quantity(b,'م²')].filter(Boolean).join(' · ');
export function balanceView(rows,building,failed=false,plantId){
 const out={metrics:'',detail:'',review:0};
 const status=building?'<span class="inv-building">تحت الإنشاء</span>':'';
 if(rows===null){
  out.metrics=status+'<p>'+(failed?'تعذر تحميل الأرصدة. أعد فتح الجرد عند الاتصال.':'بانتظار مزامنة الأرصدة')+'</p>';
  return out;
 }
 const t=inventoryTotals(rows,plantId);
 out.review=t.review.length;
 if(t.qty==null&&t.area==null){
  out.metrics=status+'<p>'+(out.review?'لا يوجد رصيد مؤكد بعد':'بانتظار أول جرد معتمد')+'</p>';
  return out;
 }
 const cell=(label,value)=>'<div><bdi dir="ltr">'+fmt(value)+'</bdi><small>'+label+'</small></div>';
 out.metrics=status+'<div class="inv-numbers">'+cell('شتلة',t.qty)+cell('م² إنجيلة',t.area)+cell('الأصناف',t.names)+'</div>';
 const line=(label,a,b)=>'<div><span>'+label+'</span><strong>'+amount(a,b)+'</strong></div>';
 out.detail=line('المتاح',t.available,t.areaFree)+line('المحجوز',t.held,t.areaHeld);
 return out;
}

// Match the yard of each mapped farm independently, including its custom
// names and saved boundaries. Branches never inherit the main farm's beds.
export function yardIndex(state,api,model,site,rows){
 const index=[];
 if(!state.loaded||rows===null)return index;
 const main=model.plan.profile.site;
 const farms=[main,...api.atlas.sites.keys()].filter((name,i,list)=>
  (!site||sameFarm(name,site))&&list.findIndex(s=>sameFarm(name,s))===i);
 for(const name of farms){
  const primary=sameFarm(name,main);
  if(!primary&&!site&&!rows.some(r=>r.confirmed&&r.available>0&&sameFarm(r.location||r.site?.split(' / ')[0],name)))continue;
  const plan=primary?model.plan:api.farms.plan(name);
  if(!sameFarm(plan?.profile?.site,name))continue;
  const stock=primary?model:farmStock(plan,sources({...state,plan,sheets:[]},api.modelIO));
  const ready=stock.waiting.filter(r=>r.confirmed&&!r.unconfirmed&&r.available>0).length;
  const done=stock.beds.filter(a=>a.automatic&&a.stock!=='check').length;
  index.push({name,ready,done,total:stock.beds.length});
 }
 return index;
}

export function mountInventory(host,api){
 const q=id=>host.querySelector('#'+id);
 const picker=q('invSite'),balance=q('invBalance'),detail=q('invDetail'),review=q('invReview');
 const map=q('invGoMap'),title=name=>api.atlas.title(name);
 let model,yards=[],optionsKey='',staged=[];
 const setHTML=(node,html)=>{if(node.innerHTML!==html)node.innerHTML=html};
 const task=(id,n)=>{
  const button=q(id);
  button.hidden=!n;
  button.querySelector('bdi').textContent=n?fmt(n):'';
 };
 function showBook(filter,ref){
  if(!model||ref&&!model.book.some(r=>r.ref===ref))return;
  showList(model,api,'book','',filter,ref);
 }
 // Re-read the selected farm when the user opens its list. Assignments
 // revalidate the same farm's source revision against current saved records.
 function openYard(name){
  const snapshot=()=>({...api.state(),plan:api.farms.plan(name)});
  const state=snapshot();
  if(!sameFarm(state.plan?.profile?.site,name))return;
  showList(summary(state,api.modelIO),api.farmActions(snapshot),'waiting','','ready');
 }
 function showReady(){
  const list=yards.filter(y=>y.ready);
  if(list.length===1)return openYard(list[0].name);
  if(!list.length)return;
  const box=api.modal('متاح للتوزيع','<div class="inv-choose-farm">'+list.map((a,i)=>
   '<button type="button" data-farm-index="'+i+'"><span>'+h(title(a.name))+'</span><bdi>'+fmt(a.ready)+'</bdi></button>'
  ).join('')+'</div>','fs-dialog');
  box.querySelector('.inv-choose-farm').onclick=e=>{
   const button=e.target.closest('button');if(!button)return;
   box.close();openYard(list[Number(button.dataset.farmIndex)].name);
  };
 }
 q('invUnplaced').onclick=()=>showBook('open');
 q('invReady').onclick=showReady;
 q('invStaged').onclick=()=>showList(api.site()?{...model,book:staged}:model,api,'book','','placed');
 q('invLedger').onclick=review.onclick=()=>api.balance(api.site());
 map.onclick=()=>api.map(api.site());
 picker.onchange=()=>{
  api.select(picker.value);
  detail.open=false;
  refresh();
 };
 function refresh(){
  const options=api.options(),key=JSON.stringify(options);
  if(key!==optionsKey){
   picker.replaceChildren(new Option('كل المواقع',''),...options.map(o=>new Option(o.title,o.name)));
   optionsKey=key;
  }
  if(api.site()&&!options.some(o=>o.name===api.site()))api.select('');
  const site=api.site(),state=api.state(),rows=api.ledger(site);
  picker.value=site;picker.disabled=false;
  const view=balanceView(rows,api.building(site),api.failed(),api.plantId);
  setHTML(balance,view.metrics);
  detail.hidden=!view.detail;
  setHTML(detail.querySelector('.inv-split'),view.detail);
  review.hidden=!view.review;
  if(view.review)review.textContent='للمراجعة · '+fmt(view.review)+' خارج الإجمالي';
  model=summary(state,api.modelIO);
  const book=model.book;
  const unplaced=book.filter(r=>!r.linked&&!r.site);
  staged=book.filter(r=>!r.linked&&r.site&&(!site||sameFarm(r.site,site)));
  task('invUnplaced',state.loaded&&!site&&unplaced.length);
  task('invStaged',state.loaded&&staged.length);
  yards=yardIndex(state,api,model,site,rows);
  task('invReady',yards.reduce((sum,a)=>sum+a.ready,0));
  map.hidden=!site;
  if(site){
   const yard=yards[0];
   map.querySelector('span').textContent=yard?.total?
    'الخريطة · '+fmt(yard.done)+' من '+fmt(yard.total)+' حوض بجرد أو توزيع معتمد':'عرض الموقع والخريطة';
  }
  return book;
 }
 return {refresh,showBook};
}
